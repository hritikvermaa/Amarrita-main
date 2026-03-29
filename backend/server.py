from fastapi import FastAPI, APIRouter, HTTPException, Request
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import razorpay
import hmac
import hashlib


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Razorpay credentials
RAZORPAY_KEY_ID = os.environ.get('RAZORPAY_KEY_ID', '')
RAZORPAY_KEY_SECRET = os.environ.get('RAZORPAY_KEY_SECRET', '')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Initialize Razorpay client
razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# Demo Booking Models
class DemoBookingCreate(BaseModel):
    studentName: str
    parentName: str
    phone: str
    grade: str
    timeSlot: str

class DemoBooking(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    studentName: str
    parentName: str
    phone: str
    grade: str
    timeSlot: str
    status: str = "pending"
    createdAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Payment Models
class PaymentOrderCreate(BaseModel):
    amount: int  # Amount in paise (₹2000 = 200000 paise)
    currency: str = "INR"
    receipt: Optional[str] = None

class PaymentVerification(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    studentName: Optional[str] = None
    parentName: Optional[str] = None
    phone: Optional[str] = None
    grade: Optional[str] = None


# Routes
@api_router.get("/")
async def root():
    return {"message": "Amarita Classes API - Super 10 Program"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    return status_checks

# Demo Booking Endpoints
@api_router.post("/demo-bookings")
async def create_demo_booking(booking: DemoBookingCreate):
    try:
        booking_obj = DemoBooking(**booking.model_dump())
        booking_dict = booking_obj.model_dump()
        
        # Serialize datetime to ISO string
        booking_dict['createdAt'] = booking_dict['createdAt'].isoformat()
        
        result = await db.demo_bookings.insert_one(booking_dict)
        
        logger.info(f"Demo booking created: {booking_dict['id']}")
        
        return {
            "success": True,
            "message": "Demo class scheduled successfully! We will contact you soon.",
            "bookingId": booking_dict['id']
        }
    except Exception as e:
        logger.error(f"Error creating demo booking: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to create booking")

@api_router.get("/demo-bookings")
async def get_demo_bookings():
    try:
        bookings = await db.demo_bookings.find({}, {"_id": 0}).sort("createdAt", -1).to_list(100)
        return {
            "success": True,
            "bookings": bookings
        }
    except Exception as e:
        logger.error(f"Error fetching bookings: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch bookings")

# Razorpay Payment Endpoints
@api_router.post("/create-payment-order")
async def create_payment_order(order_data: PaymentOrderCreate):
    try:
        # Create Razorpay order
        receipt = order_data.receipt or f"rcpt_{str(uuid.uuid4())[:8]}"
        
        razorpay_order = razorpay_client.order.create({
            "amount": order_data.amount,
            "currency": order_data.currency,
            "receipt": receipt,
            "payment_capture": 1
        })
        
        # Store order in database
        order_record = {
            "orderId": razorpay_order["id"],
            "amount": order_data.amount,
            "currency": order_data.currency,
            "receipt": receipt,
            "status": "created",
            "createdAt": datetime.now(timezone.utc).isoformat()
        }
        
        await db.payment_orders.insert_one(order_record)
        
        logger.info(f"Payment order created: {razorpay_order['id']}")
        
        return {
            "success": True,
            "orderId": razorpay_order["id"],
            "amount": razorpay_order["amount"],
            "currency": razorpay_order["currency"],
            "razorpayKeyId": RAZORPAY_KEY_ID
        }
    except Exception as e:
        logger.error(f"Error creating payment order: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to create payment order: {str(e)}")

@api_router.post("/verify-payment")
async def verify_payment(verification: PaymentVerification):
    try:
        # Verify signature
        signature = verification.razorpay_signature
        order_id = verification.razorpay_order_id
        payment_id = verification.razorpay_payment_id
        
        # Generate signature for verification
        message = f"{order_id}|{payment_id}"
        generated_signature = hmac.new(
            RAZORPAY_KEY_SECRET.encode(),
            message.encode(),
            hashlib.sha256
        ).hexdigest()
        
        if generated_signature != signature:
            raise HTTPException(status_code=400, detail="Invalid payment signature")
        
        # Update order status in database
        await db.payment_orders.update_one(
            {"orderId": order_id},
            {
                "$set": {
                    "status": "paid",
                    "paymentId": payment_id,
                    "paidAt": datetime.now(timezone.utc).isoformat()
                }
            }
        )
        
        # Create enrollment record
        enrollment = {
            "id": str(uuid.uuid4()),
            "orderId": order_id,
            "paymentId": payment_id,
            "studentName": verification.studentName,
            "parentName": verification.parentName,
            "phone": verification.phone,
            "grade": verification.grade,
            "enrolledAt": datetime.now(timezone.utc).isoformat(),
            "status": "active"
        }
        
        await db.enrollments.insert_one(enrollment)
        
        logger.info(f"Payment verified and enrollment created: {enrollment['id']}")
        
        return {
            "success": True,
            "message": "Payment successful! Welcome to Super 10 batch.",
            "enrollmentId": enrollment['id']
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error verifying payment: {str(e)}")
        raise HTTPException(status_code=500, detail="Payment verification failed")

@api_router.get("/enrollments")
async def get_enrollments():
    try:
        enrollments = await db.enrollments.find({}, {"_id": 0}).sort("enrolledAt", -1).to_list(100)
        return {
            "success": True,
            "enrollments": enrollments
        }
    except Exception as e:
        logger.error(f"Error fetching enrollments: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch enrollments")

# Admin endpoints
@api_router.get("/admin/stats")
async def get_admin_stats():
    try:
        total_demos = await db.demo_bookings.count_documents({})
        pending_demos = await db.demo_bookings.count_documents({"status": "pending"})
        completed_demos = await db.demo_bookings.count_documents({"status": "completed"})
        total_enrollments = await db.enrollments.count_documents({})
        active_students = await db.enrollments.count_documents({"status": "active"})
        
        return {
            "success": True,
            "stats": {
                "totalDemos": total_demos,
                "pendingDemos": pending_demos,
                "completedDemos": completed_demos,
                "totalEnrollments": total_enrollments,
                "activeStudents": active_students
            }
        }
    except Exception as e:
        logger.error(f"Error fetching admin stats: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch stats")

@api_router.patch("/admin/demo-bookings/{booking_id}")
async def update_demo_booking(booking_id: str, status: str):
    try:
        result = await db.demo_bookings.update_one(
            {"id": booking_id},
            {"$set": {"status": status}}
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Booking not found")
        
        return {
            "success": True,
            "message": "Booking status updated"
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating booking: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to update booking")

@api_router.post("/admin/convert-to-enrollment")
async def convert_demo_to_enrollment(booking_id: str):
    try:
        # Get demo booking
        booking = await db.demo_bookings.find_one({"id": booking_id}, {"_id": 0})
        
        if not booking:
            raise HTTPException(status_code=404, detail="Booking not found")
        
        # Create enrollment from booking
        enrollment = {
            "id": str(uuid.uuid4()),
            "studentName": booking["studentName"],
            "parentName": booking["parentName"],
            "phone": booking["phone"],
            "grade": booking["grade"],
            "enrolledAt": datetime.now(timezone.utc).isoformat(),
            "status": "active",
            "source": "demo_conversion"
        }
        
        await db.enrollments.insert_one(enrollment)
        
        # Update demo booking status
        await db.demo_bookings.update_one(
            {"id": booking_id},
            {"$set": {"status": "converted"}}
        )
        
        logger.info(f"Converted demo booking {booking_id} to enrollment")
        
        return {
            "success": True,
            "message": "Demo booking converted to enrollment successfully",
            "enrollmentId": enrollment["id"]
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error converting booking: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to convert booking")

@api_router.patch("/admin/enrollments/{enrollment_id}")
async def update_enrollment(enrollment_id: str, status: str):
    try:
        result = await db.enrollments.update_one(
            {"id": enrollment_id},
            {"$set": {"status": status}}
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Enrollment not found")
        
        return {
            "success": True,
            "message": "Enrollment status updated"
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating enrollment: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to update enrollment")

@api_router.get("/admin/payments")
async def get_admin_payments():
    try:
        # Get all payment orders
        payments = await db.payment_orders.find({}, {"_id": 0}).sort("createdAt", -1).to_list(100)
        
        # Enrich with enrollment data
        enriched_payments = []
        for payment in payments:
            # Find corresponding enrollment
            enrollment = await db.enrollments.find_one(
                {"orderId": payment.get("orderId")}, 
                {"_id": 0}
            )
            
            if enrollment:
                payment_data = {
                    "id": payment.get("orderId"),
                    "studentName": enrollment.get("studentName", "N/A"),
                    "parentName": enrollment.get("parentName", "N/A"),
                    "phone": enrollment.get("phone", "N/A"),
                    "subscriptionId": payment.get("orderId"),
                    "paymentId": payment.get("paymentId", "N/A"),
                    "amount": payment.get("amount", 200000) / 100,  # Convert from paise
                    "currency": payment.get("currency", "INR"),
                    "paymentStatus": payment.get("status", "pending"),
                    "subscriptionStatus": enrollment.get("status", "active"),
                    "createdAt": payment.get("createdAt"),
                    "paidAt": payment.get("paidAt"),
                    "nextBillingDate": None  # Can be calculated or stored
                }
                enriched_payments.append(payment_data)
        
        return {
            "success": True,
            "payments": enriched_payments
        }
    except Exception as e:
        logger.error(f"Error fetching payments: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch payments")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
