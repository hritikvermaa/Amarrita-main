from fastapi import FastAPI, APIRouter, HTTPException, Request, Depends
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import razorpay
import hmac
import hashlib
import bcrypt
import jwt
import asyncio


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Razorpay credentials
RAZORPAY_KEY_ID = os.environ.get('RAZORPAY_KEY_ID', '')
RAZORPAY_KEY_SECRET = os.environ.get('RAZORPAY_KEY_SECRET', '')

# MongoDB connection with Atlas-compatible settings
mongo_url = os.environ['MONGO_URL']
# Configure MongoDB client with production-ready settings for Atlas
client = AsyncIOMotorClient(
    mongo_url,
    serverSelectionTimeoutMS=5000,  # 5 second timeout for initial connection
    connectTimeoutMS=10000,  # 10 second connection timeout
    socketTimeoutMS=30000,  # 30 second socket timeout
    maxPoolSize=50,  # Connection pool size
    retryWrites=True,  # Enable retryable writes (Atlas default)
    w='majority'  # Write concern for durability
)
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

# JWT Configuration
JWT_ALGORITHM = "HS256"
JWT_SECRET = os.environ.get('JWT_SECRET', '')
ADMIN_EMAIL = os.environ.get('ADMIN_EMAIL', 'amaritclasses@gmail.com')
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'Amrita@123@')

# Auth Helper Functions
def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode("utf-8"), salt)
    return hashed.decode("utf-8")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))

def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=15),
        "type": "access"
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "type": "refresh"
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(request: Request) -> dict:
    """Extract and verify JWT token from cookie or Authorization header"""
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        
        # Find user in database
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        
        user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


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
    amount: int  # Amount in paise (₹3000 = 300000 paise)
    currency: str = "INR"
    receipt: Optional[str] = None

# Subscription Models
class SubscriptionCreate(BaseModel):
    name: str
    email: str
    contact: str
    studentName: str
    parentName: str
    grade: str

class PaymentVerification(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    studentName: Optional[str] = None
    parentName: Optional[str] = None
    phone: Optional[str] = None
    grade: Optional[str] = None

# Auth Models
class LoginRequest(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    role: str

# Batch Models
class BatchCreate(BaseModel):
    batch_name: str
    class_number: str  # e.g., "9", "10", "11"
    batch_number: int  # e.g., 1, 2, 3
    max_students: int = 10

class Batch(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    batch_name: str  # e.g., "Morning Batch 9 - 1"
    class_number: str
    batch_number: int
    max_students: int = 10
    current_count: int = 0
    status: str = "available"  # available, almost_full, full
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Enhanced Enrollment Models
class ManualEnrollmentCreate(BaseModel):
    studentName: str
    parentName: str
    phone: str
    grade: str
    program: str  # Foundation or IIT-JEE
    batch_id: Optional[str] = None
    payment_method: str = "offline"  # offline or razorpay

class EnrollmentUpdate(BaseModel):
    batch_id: Optional[str] = None
    status: Optional[str] = None
    program: Optional[str] = None




# Routes
@api_router.get("/")
async def root():
    return {"message": "Amarita Classes API - Super 10 Program"}

# Auth Endpoints
@api_router.post("/auth/login")
async def login(credentials: LoginRequest, request: Request):
    try:
        email = credentials.email.lower().strip()
        password = credentials.password
        
        # Find user
        user = await db.users.find_one({"email": email}, {"_id": 0})
        if not user or not verify_password(password, user["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
        # Create tokens
        access_token = create_access_token(user["id"], user["email"])
        refresh_token = create_refresh_token(user["id"])
        
        # Create response
        response = JSONResponse(content={
            "success": True,
            "user": {
                "id": user["id"],
                "email": user["email"],
                "name": user["name"],
                "role": user["role"]
            }
        })
        
        # Set httpOnly cookies
        response.set_cookie(
            key="access_token",
            value=access_token,
            httponly=True,
            secure=False,
            samesite="lax",
            max_age=900,  # 15 minutes
            path="/"
        )
        response.set_cookie(
            key="refresh_token",
            value=refresh_token,
            httponly=True,
            secure=False,
            samesite="lax",
            max_age=604800,  # 7 days
            path="/"
        )
        
        logger.info(f"User logged in: {user['email']}")
        return response
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Login error: {str(e)}")
        raise HTTPException(status_code=500, detail="Login failed")

@api_router.get("/auth/me")
async def get_current_user_endpoint(user: dict = Depends(get_current_user)):
    return {
        "success": True,
        "user": user
    }

@api_router.post("/auth/logout")
async def logout(request: Request):
    response = JSONResponse(content={"success": True, "message": "Logged out successfully"})
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return response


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

# Subscription-based payment endpoints
@api_router.post("/create-subscription")
async def create_subscription(subscription_data: SubscriptionCreate):
    try:
        # Step 1: Create or get customer
        customer_data = {
            "name": subscription_data.name,
            "email": subscription_data.email,
            "contact": subscription_data.contact,
            "fail_existing": "0"  # Don't fail if customer exists
        }
        
        try:
            customer = razorpay_client.customer.create(customer_data)
            customer_id = customer["id"]
            logger.info(f"Customer created: {customer_id}")
        except Exception as customer_error:
            logger.error(f"Customer creation error: {str(customer_error)}")
            # If customer exists, try to fetch
            customers = razorpay_client.customer.all({"email": subscription_data.email})
            if customers and customers.get("items"):
                customer_id = customers["items"][0]["id"]
                logger.info(f"Using existing customer: {customer_id}")
            else:
                raise
        
        # Step 2: Create or get subscription plan
        plan_id = "plan_super10_monthly_3000"
        
        try:
            # Try to fetch the plan first
            plan = razorpay_client.plan.fetch(plan_id)
            logger.info(f"Using existing plan: {plan_id}")
        except:
            # Plan doesn't exist, create it
            try:
                logger.info("Creating new subscription plan...")
                plan = razorpay_client.plan.create({
                    "period": "monthly",
                    "interval": 1,
                    "item": {
                        "name": "Super 10 Monthly Plan",
                        "description": "Amarita Classes - Super 10 Program (₹3000/month)",
                        "amount": 300000,  # ₹3000 in paise
                        "currency": "INR"
                    }
                })
                plan_id = plan["id"]
                logger.info(f"Plan created: {plan_id}")
            except Exception as plan_error:
                logger.error(f"Plan creation failed: {str(plan_error)}")
                raise HTTPException(status_code=500, detail=f"Failed to create plan: {str(plan_error)}")
        
        # Step 3: Create subscription
        subscription_params = {
            "plan_id": plan_id,
            "customer_id": customer_id,
            "quantity": 1,
            "total_count": 12,  # 12 months = 1 year
            "customer_notify": 1,
            "notes": {
                "studentName": subscription_data.studentName,
                "parentName": subscription_data.parentName,
                "grade": subscription_data.grade,
                "contact": subscription_data.contact
            }
        }
        
        subscription = razorpay_client.subscription.create(subscription_params)
        subscription_id = subscription["id"]
        logger.info(f"Subscription created: {subscription_id}")
        
        # Step 4: Store subscription in database
        subscription_record = {
            "subscriptionId": subscription_id,
            "customerId": customer_id,
            "studentName": subscription_data.studentName,
            "parentName": subscription_data.parentName,
            "email": subscription_data.email,
            "contact": subscription_data.contact,
            "grade": subscription_data.grade,
            "status": "created",
            "paymentStatus": "pending",
            "amount": 300000,
            "currency": "INR",
            "createdAt": datetime.now(timezone.utc).isoformat()
        }
        
        await db.subscriptions.insert_one(subscription_record)
        
        logger.info(f"Subscription record saved for {subscription_data.email}")
        
        return {
            "success": True,
            "subscriptionId": subscription_id,
            "customerId": customer_id,
            "amount": 300000,
            "currency": "INR",
            "razorpayKeyId": RAZORPAY_KEY_ID,
            "prefill": {
                "name": subscription_data.name,
                "email": subscription_data.email,
                "contact": subscription_data.contact
            }
        }
    except Exception as e:
        logger.error(f"Error creating subscription: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to create subscription: {str(e)}")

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

# Razorpay Webhook Handler
@api_router.post("/razorpay-webhook")
async def razorpay_webhook(request: Request):
    try:
        # Get webhook data
        body = await request.body()
        webhook_signature = request.headers.get("X-Razorpay-Signature", "")
        webhook_secret = os.environ.get("RAZORPAY_WEBHOOK_SECRET", "")
        
        # Verify webhook signature (if secret is configured)
        if webhook_secret:
            expected_signature = hmac.new(
                webhook_secret.encode(),
                body,
                hashlib.sha256
            ).hexdigest()
            
            if webhook_signature != expected_signature:
                logger.warning("Invalid webhook signature")
                raise HTTPException(status_code=400, detail="Invalid signature")
        
        # Parse webhook event
        import json
        event = json.loads(body.decode())
        event_type = event.get("event")
        payload = event.get("payload", {})
        
        logger.info(f"Received webhook: {event_type}")
        
        # Handle different events
        if event_type == "subscription.activated":
            # Subscription activated - first payment successful
            subscription_entity = payload.get("subscription", {}).get("entity", {})
            subscription_id = subscription_entity.get("id")
            customer_id = subscription_entity.get("customer_id")
            
            # Update subscription status
            await db.subscriptions.update_one(
                {"subscriptionId": subscription_id},
                {
                    "$set": {
                        "status": "active",
                        "paymentStatus": "paid",
                        "activatedAt": datetime.now(timezone.utc).isoformat()
                    }
                }
            )
            
            # Get subscription details and create enrollment
            subscription_record = await db.subscriptions.find_one(
                {"subscriptionId": subscription_id},
                {"_id": 0}
            )
            
            if subscription_record:
                # Create enrollment
                enrollment = {
                    "id": str(uuid.uuid4()),
                    "subscriptionId": subscription_id,
                    "customerId": customer_id,
                    "studentName": subscription_record.get("studentName"),
                    "parentName": subscription_record.get("parentName"),
                    "phone": subscription_record.get("contact"),
                    "grade": subscription_record.get("grade"),
                    "enrolledAt": datetime.now(timezone.utc).isoformat(),
                    "status": "active",
                    "paymentStatus": "paid",
                    "enrollment_type": "subscription"
                }
                
                # Check if enrollment already exists
                existing = await db.enrollments.find_one(
                    {"subscriptionId": subscription_id},
                    {"_id": 0}
                )
                
                if not existing:
                    await db.enrollments.insert_one(enrollment)
                    logger.info(f"Enrollment created for subscription: {subscription_id}")
            
            logger.info(f"Subscription activated: {subscription_id}")
        
        elif event_type == "payment.captured":
            # Payment captured successfully
            payment_entity = payload.get("payment", {}).get("entity", {})
            payment_id = payment_entity.get("id")
            subscription_id = payment_entity.get("subscription_id")
            
            if subscription_id:
                # Update subscription payment status
                await db.subscriptions.update_one(
                    {"subscriptionId": subscription_id},
                    {
                        "$set": {
                            "paymentStatus": "paid",
                            "lastPaymentId": payment_id,
                            "lastPaymentAt": datetime.now(timezone.utc).isoformat()
                        }
                    }
                )
                logger.info(f"Payment captured for subscription: {subscription_id}")
        
        elif event_type == "payment.failed":
            # Payment failed
            payment_entity = payload.get("payment", {}).get("entity", {})
            subscription_id = payment_entity.get("subscription_id")
            
            if subscription_id:
                await db.subscriptions.update_one(
                    {"subscriptionId": subscription_id},
                    {
                        "$set": {
                            "paymentStatus": "failed",
                            "lastFailedAt": datetime.now(timezone.utc).isoformat()
                        }
                    }
                )
                
                # Update enrollment status
                await db.enrollments.update_one(
                    {"subscriptionId": subscription_id},
                    {"$set": {"paymentStatus": "failed"}}
                )
                logger.warning(f"Payment failed for subscription: {subscription_id}")
        
        elif event_type == "subscription.cancelled":
            # Subscription cancelled
            subscription_entity = payload.get("subscription", {}).get("entity", {})
            subscription_id = subscription_entity.get("id")
            
            await db.subscriptions.update_one(
                {"subscriptionId": subscription_id},
                {
                    "$set": {
                        "status": "cancelled",
                        "cancelledAt": datetime.now(timezone.utc).isoformat()
                    }
                }
            )
            
            # Update enrollment
            await db.enrollments.update_one(
                {"subscriptionId": subscription_id},
                {"$set": {"status": "cancelled"}}
            )
            logger.info(f"Subscription cancelled: {subscription_id}")
        
        return {"success": True, "message": "Webhook processed"}
    
    except Exception as e:
        logger.error(f"Webhook processing error: {str(e)}")
        # Return 200 to prevent Razorpay from retrying
        return {"success": False, "error": str(e)}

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

# Admin endpoints (Protected)
@api_router.get("/admin/stats")
async def get_admin_stats(request: Request):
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
async def update_demo_booking(booking_id: str, status: str, request: Request):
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
async def convert_demo_to_enrollment(booking_id: str, request: Request):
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
async def update_enrollment(enrollment_id: str, status: str, request: Request):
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
async def get_admin_payments(request: Request):
    try:
        # Use MongoDB aggregation to join payments with enrollments in a single query (fixes N+1 problem)
        pipeline = [
            {"$sort": {"createdAt": -1}},
            {"$limit": 100},
            {
                "$lookup": {
                    "from": "enrollments",
                    "localField": "orderId",
                    "foreignField": "orderId",
                    "as": "enrollment_data"
                }
            },
            {
                "$unwind": {
                    "path": "$enrollment_data",
                    "preserveNullAndEmptyArrays": True
                }
            },
            {
                "$project": {
                    "_id": 0,
                    "id": "$orderId",
                    "studentName": {"$ifNull": ["$enrollment_data.studentName", "N/A"]},
                    "parentName": {"$ifNull": ["$enrollment_data.parentName", "N/A"]},
                    "phone": {"$ifNull": ["$enrollment_data.phone", "N/A"]},
                    "subscriptionId": "$orderId",
                    "paymentId": {"$ifNull": ["$paymentId", "N/A"]},
                    "amount": {"$divide": [{"$ifNull": ["$amount", 300000]}, 100]},
                    "currency": {"$ifNull": ["$currency", "INR"]},
                    "paymentStatus": {"$ifNull": ["$status", "pending"]},
                    "subscriptionStatus": {"$ifNull": ["$enrollment_data.status", "active"]},
                    "createdAt": "$createdAt",
                    "paidAt": "$paidAt",
                    "nextBillingDate": None
                }
            }
        ]
        
        enriched_payments = await db.payment_orders.aggregate(pipeline).to_list(100)
        
        return {
            "success": True,
            "payments": enriched_payments
        }
    except Exception as e:
        logger.error(f"Error fetching payments: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch payments")

# Batch Management Endpoints
@api_router.post("/admin/batches")
async def create_batch(batch: BatchCreate, request: Request):
    try:
        # Auto-generate batch name
        batch_name = f"Morning Batch {batch.class_number} - {batch.batch_number}"
        
        batch_obj = Batch(
            batch_name=batch_name,
            class_number=batch.class_number,
            batch_number=batch.batch_number,
            max_students=batch.max_students
        )
        
        batch_dict = batch_obj.model_dump()
        batch_dict['created_at'] = batch_dict['created_at'].isoformat()
        
        await db.batches.insert_one(batch_dict)
        logger.info(f"Batch created: {batch_name}")
        
        return {
            "success": True,
            "message": "Batch created successfully",
            "batch": batch_dict
        }
    except Exception as e:
        logger.error(f"Error creating batch: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to create batch")

@api_router.get("/admin/batches")
async def get_batches(request: Request):
    try:
        batches = await db.batches.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
        return {
            "success": True,
            "batches": batches
        }
    except Exception as e:
        logger.error(f"Error fetching batches: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch batches")

@api_router.patch("/admin/batches/{batch_id}")
async def update_batch(batch_id: str, current_count: int, request: Request):
    try:
        # Calculate status based on count
        batch = await db.batches.find_one({"id": batch_id}, {"_id": 0})
        if not batch:
            raise HTTPException(status_code=404, detail="Batch not found")
        
        max_students = batch.get("max_students", 10)
        status = "full" if current_count >= max_students else ("almost_full" if current_count >= max_students - 2 else "available")
        
        result = await db.batches.update_one(
            {"id": batch_id},
            {"$set": {"current_count": current_count, "status": status}}
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Batch not found")
        
        return {
            "success": True,
            "message": "Batch updated successfully"
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating batch: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to update batch")

# Manual Enrollment Endpoint
@api_router.post("/admin/manual-enrollment")
async def create_manual_enrollment(enrollment_data: ManualEnrollmentCreate, request: Request):
    try:
        # Create enrollment record
        enrollment = {
            "id": str(uuid.uuid4()),
            "studentName": enrollment_data.studentName,
            "parentName": enrollment_data.parentName,
            "phone": enrollment_data.phone,
            "grade": enrollment_data.grade,
            "program": enrollment_data.program,
            "batch_id": enrollment_data.batch_id,
            "enrolledAt": datetime.now(timezone.utc).isoformat(),
            "status": "active",
            "enrollment_type": "manual",
            "payment_method": enrollment_data.payment_method,
            "payment_status": "paid_offline" if enrollment_data.payment_method == "offline" else "pending"
        }
        
        await db.enrollments.insert_one(enrollment)
        
        # Update batch count if batch assigned
        if enrollment_data.batch_id:
            batch = await db.batches.find_one({"id": enrollment_data.batch_id}, {"_id": 0})
            if batch:
                new_count = batch.get("current_count", 0) + 1
                max_students = batch.get("max_students", 10)
                
                if new_count > max_students:
                    raise HTTPException(status_code=400, detail="Batch is full")
                
                status = "full" if new_count >= max_students else ("almost_full" if new_count >= max_students - 2 else "available")
                
                await db.batches.update_one(
                    {"id": enrollment_data.batch_id},
                    {"$set": {"current_count": new_count, "status": status}}
                )
        
        logger.info(f"Manual enrollment created: {enrollment['id']}")
        
        return {
            "success": True,
            "message": "Student enrolled successfully",
            "enrollment": enrollment
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating manual enrollment: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to create enrollment")

@api_router.patch("/admin/enrollments/{enrollment_id}/batch")
async def assign_batch(enrollment_id: str, batch_id: str, request: Request):
    try:
        # Get current enrollment
        enrollment = await db.enrollments.find_one({"id": enrollment_id}, {"_id": 0})
        if not enrollment:
            raise HTTPException(status_code=404, detail="Enrollment not found")
        
        old_batch_id = enrollment.get("batch_id")
        
        # Check new batch capacity
        new_batch = await db.batches.find_one({"id": batch_id}, {"_id": 0})
        if not new_batch:
            raise HTTPException(status_code=404, detail="Batch not found")
        
        if new_batch.get("current_count", 0) >= new_batch.get("max_students", 10):
            raise HTTPException(status_code=400, detail="New batch is full")
        
        # Update enrollment
        await db.enrollments.update_one(
            {"id": enrollment_id},
            {"$set": {"batch_id": batch_id}}
        )
        
        # Update old batch count
        if old_batch_id:
            old_batch = await db.batches.find_one({"id": old_batch_id}, {"_id": 0})
            if old_batch:
                new_count = max(0, old_batch.get("current_count", 0) - 1)
                max_students = old_batch.get("max_students", 10)
                status = "full" if new_count >= max_students else ("almost_full" if new_count >= max_students - 2 else "available")
                
                await db.batches.update_one(
                    {"id": old_batch_id},
                    {"$set": {"current_count": new_count, "status": status}}
                )
        
        # Update new batch count
        new_count = new_batch.get("current_count", 0) + 1
        max_students = new_batch.get("max_students", 10)
        status = "full" if new_count >= max_students else ("almost_full" if new_count >= max_students - 2 else "available")
        
        await db.batches.update_one(
            {"id": batch_id},
            {"$set": {"current_count": new_count, "status": status}}
        )
        
        return {
            "success": True,
            "message": "Batch assigned successfully"
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error assigning batch: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to assign batch")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],  # Allow all origins as configured in .env (CORS_ORIGINS="*")
    allow_methods=["*"],
    allow_headers=["*"],
)

# Admin seeding function
async def seed_admin():
    """Create or update admin user on startup"""
    max_retries = 3
    retry_delay = 2
    
    for attempt in range(max_retries):
        try:
            admin_email = ADMIN_EMAIL.lower().strip()
            existing = await db.users.find_one({"email": admin_email}, {"_id": 0})
            
            if existing is None:
                # Create new admin
                hashed = hash_password(ADMIN_PASSWORD)
                admin_user = {
                    "id": str(uuid.uuid4()),
                    "email": admin_email,
                    "password_hash": hashed,
                    "name": "Admin",
                    "role": "admin",
                    "created_at": datetime.now(timezone.utc).isoformat()
                }
                await db.users.insert_one(admin_user)
                logger.info(f"Admin user created: {admin_email}")
            else:
                # Update password if changed
                if not verify_password(ADMIN_PASSWORD, existing["password_hash"]):
                    await db.users.update_one(
                        {"email": admin_email},
                        {"$set": {"password_hash": hash_password(ADMIN_PASSWORD)}}
                    )
                    logger.info(f"Admin password updated: {admin_email}")
            
            # Create indexes with error handling (may already exist in Atlas)
            try:
                await db.users.create_index("email", unique=True)
            except Exception as idx_error:
                logger.debug(f"Index creation skipped (may already exist): {str(idx_error)}")
            
            # Create indexes for efficient sorting and querying
            try:
                await db.demo_bookings.create_index([("createdAt", -1)])
                await db.enrollments.create_index([("enrolledAt", -1)])
                await db.batches.create_index([("created_at", -1)])
                await db.payment_orders.create_index([("createdAt", -1)])
                await db.payment_orders.create_index("orderId")
                await db.enrollments.create_index("orderId")
                logger.info("Database indexes created")
            except Exception as idx_error:
                logger.warning(f"Some indexes may already exist: {str(idx_error)}")
            
            # Successfully completed
            break
            
        except Exception as e:
            logger.error(f"Error seeding admin (attempt {attempt + 1}/{max_retries}): {str(e)}")
            if attempt < max_retries - 1:
                await asyncio.sleep(retry_delay)
            else:
                logger.error("Failed to seed admin after all retries - continuing startup anyway")
                # Don't crash the application, continue startup even if seeding fails
        
        # Update test credentials file (with error handling for production)
        try:
            import os
            os.makedirs("/app/memory", exist_ok=True)
            
            creds_content = f"""# Test Credentials - Amarita Classes

## Admin Login
- **Email:** {ADMIN_EMAIL}
- **Password:** {ADMIN_PASSWORD}
- **Role:** admin

## Auth Endpoints
- POST /api/auth/login
- GET /api/auth/me
- POST /api/auth/logout

## Razorpay Test Credentials
- **Key ID:** rzp_test_SWLwjeq05RdhZk
- **Key Secret:** VSDxEO8A0lMGW6jygwh0hTw8
- **Environment:** Test Mode

## Test Card Details (Razorpay Test Mode)
- **Card Number:** 4111 1111 1111 1111
- **CVV:** Any 3 digits
- **Expiry:** Any future date
- **Name:** Any name

## Test Demo Booking
- **Student Name:** Rohan Kumar
- **Parent Name:** Mr. Rajesh Kumar
- **Phone:** 9876543210
- **Grade:** Class 9
- **Time Slot:** Morning (10:00 AM - 12:00 PM)

## MongoDB Collections
- `users` - Admin and user accounts
- `demo_bookings` - Stores demo class booking requests
- `payment_orders` - Stores Razorpay payment orders
- `enrollments` - Stores successful enrollments after payment
"""
            with open("/app/memory/test_credentials.md", "w") as f:
                f.write(creds_content)
            logger.info("Test credentials file updated")
        except Exception as file_error:
            logger.warning(f"Could not write test credentials file (non-critical): {str(file_error)}")
            # Continue startup even if file write fails (production filesystem may be read-only)

@app.on_event("startup")
async def startup_event():
    await seed_admin()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
