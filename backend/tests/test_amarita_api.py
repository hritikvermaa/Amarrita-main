"""
Comprehensive API Tests for Amarita Classes - Super 10 Program
Tests: Demo Bookings, Payments, Enrollments, Admin endpoints
"""
import pytest
import requests
import os
import uuid
from datetime import datetime

# Get BASE_URL from environment
BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test data prefix for cleanup
TEST_PREFIX = "TEST_"


class TestHealthAndRoot:
    """Basic health check and root endpoint tests"""
    
    def test_root_endpoint(self):
        """Test root API endpoint returns expected message"""
        response = requests.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert "Amarita Classes" in data["message"]
        print(f"✓ Root endpoint working: {data['message']}")


class TestDemoBookings:
    """Demo Booking CRUD operations tests"""
    
    def test_create_demo_booking(self):
        """Test creating a new demo booking"""
        booking_data = {
            "studentName": f"{TEST_PREFIX}Student_{uuid.uuid4().hex[:6]}",
            "parentName": f"{TEST_PREFIX}Parent_{uuid.uuid4().hex[:6]}",
            "phone": "9876543210",
            "grade": "Class 9",
            "timeSlot": "Morning (10:00 AM - 12:00 PM)"
        }
        
        response = requests.post(f"{BASE_URL}/api/demo-bookings", json=booking_data)
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] == True
        assert "bookingId" in data
        assert "message" in data
        
        print(f"✓ Demo booking created: {data['bookingId']}")
        return data["bookingId"]
    
    def test_get_demo_bookings(self):
        """Test fetching all demo bookings"""
        response = requests.get(f"{BASE_URL}/api/demo-bookings")
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] == True
        assert "bookings" in data
        assert isinstance(data["bookings"], list)
        
        print(f"✓ Fetched {len(data['bookings'])} demo bookings")
    
    def test_create_and_verify_demo_booking(self):
        """Test creating a demo booking and verifying it appears in list"""
        # Create booking
        unique_name = f"{TEST_PREFIX}Verify_{uuid.uuid4().hex[:6]}"
        booking_data = {
            "studentName": unique_name,
            "parentName": f"{TEST_PREFIX}Parent",
            "phone": "9999999999",
            "grade": "Class 10",
            "timeSlot": "Evening (4:00 PM - 6:00 PM)"
        }
        
        create_response = requests.post(f"{BASE_URL}/api/demo-bookings", json=booking_data)
        assert create_response.status_code == 200
        booking_id = create_response.json()["bookingId"]
        
        # Verify in list
        get_response = requests.get(f"{BASE_URL}/api/demo-bookings")
        assert get_response.status_code == 200
        
        bookings = get_response.json()["bookings"]
        found = any(b["id"] == booking_id for b in bookings)
        assert found, f"Created booking {booking_id} not found in list"
        
        print(f"✓ Demo booking {booking_id} verified in list")
        return booking_id


class TestPaymentOrders:
    """Razorpay Payment Order tests"""
    
    def test_create_payment_order(self):
        """Test creating a Razorpay payment order"""
        order_data = {
            "amount": 200000,  # ₹2000 in paise
            "currency": "INR"
        }
        
        response = requests.post(f"{BASE_URL}/api/create-payment-order", json=order_data)
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] == True
        assert "orderId" in data
        assert data["orderId"].startswith("order_")
        assert data["amount"] == 200000
        assert data["currency"] == "INR"
        assert "razorpayKeyId" in data
        
        print(f"✓ Payment order created: {data['orderId']}")
        return data["orderId"]
    
    def test_create_payment_order_custom_amount(self):
        """Test creating payment order with custom amount"""
        order_data = {
            "amount": 100000,  # ₹1000 in paise
            "currency": "INR",
            "receipt": f"test_rcpt_{uuid.uuid4().hex[:8]}"
        }
        
        response = requests.post(f"{BASE_URL}/api/create-payment-order", json=order_data)
        assert response.status_code == 200
        
        data = response.json()
        assert data["amount"] == 100000
        
        print(f"✓ Custom payment order created: {data['orderId']}")


class TestPaymentVerification:
    """Payment verification tests"""
    
    def test_verify_payment_invalid_signature(self):
        """Test payment verification with invalid signature returns error"""
        verification_data = {
            "razorpay_order_id": "order_test123",
            "razorpay_payment_id": "pay_test123",
            "razorpay_signature": "invalid_signature",
            "studentName": "Test Student",
            "parentName": "Test Parent",
            "phone": "9876543210",
            "grade": "Class 9"
        }
        
        response = requests.post(f"{BASE_URL}/api/verify-payment", json=verification_data)
        # Should return 400 for invalid signature
        assert response.status_code == 400
        
        data = response.json()
        assert "detail" in data
        assert "Invalid" in data["detail"] or "signature" in data["detail"].lower()
        
        print("✓ Invalid signature correctly rejected")


class TestEnrollments:
    """Enrollment endpoint tests"""
    
    def test_get_enrollments(self):
        """Test fetching all enrollments"""
        response = requests.get(f"{BASE_URL}/api/enrollments")
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] == True
        assert "enrollments" in data
        assert isinstance(data["enrollments"], list)
        
        print(f"✓ Fetched {len(data['enrollments'])} enrollments")


class TestAdminStats:
    """Admin statistics endpoint tests"""
    
    def test_get_admin_stats(self):
        """Test fetching admin dashboard statistics"""
        response = requests.get(f"{BASE_URL}/api/admin/stats")
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] == True
        assert "stats" in data
        
        stats = data["stats"]
        required_fields = ["totalDemos", "pendingDemos", "completedDemos", "totalEnrollments", "activeStudents"]
        for field in required_fields:
            assert field in stats, f"Missing field: {field}"
            assert isinstance(stats[field], int), f"{field} should be integer"
        
        print(f"✓ Admin stats: {stats}")


class TestAdminDemoBookingUpdate:
    """Admin demo booking update tests"""
    
    def test_update_demo_booking_status(self):
        """Test updating demo booking status to completed"""
        # First create a booking
        booking_data = {
            "studentName": f"{TEST_PREFIX}UpdateTest_{uuid.uuid4().hex[:6]}",
            "parentName": f"{TEST_PREFIX}Parent",
            "phone": "9876543210",
            "grade": "Class 9",
            "timeSlot": "Morning (10:00 AM - 12:00 PM)"
        }
        
        create_response = requests.post(f"{BASE_URL}/api/demo-bookings", json=booking_data)
        assert create_response.status_code == 200
        booking_id = create_response.json()["bookingId"]
        
        # Update status
        update_response = requests.patch(
            f"{BASE_URL}/api/admin/demo-bookings/{booking_id}?status=completed"
        )
        assert update_response.status_code == 200
        
        data = update_response.json()
        assert data["success"] == True
        
        # Verify status changed
        get_response = requests.get(f"{BASE_URL}/api/demo-bookings")
        bookings = get_response.json()["bookings"]
        updated_booking = next((b for b in bookings if b["id"] == booking_id), None)
        assert updated_booking is not None
        assert updated_booking["status"] == "completed"
        
        print(f"✓ Booking {booking_id} status updated to completed")
    
    def test_update_nonexistent_booking(self):
        """Test updating non-existent booking returns 404"""
        fake_id = f"nonexistent_{uuid.uuid4().hex}"
        response = requests.patch(
            f"{BASE_URL}/api/admin/demo-bookings/{fake_id}?status=completed"
        )
        assert response.status_code == 404
        
        print("✓ Non-existent booking correctly returns 404")


class TestAdminConvertToEnrollment:
    """Admin convert demo to enrollment tests"""
    
    def test_convert_demo_to_enrollment(self):
        """Test converting a demo booking to enrollment"""
        # Create a demo booking
        booking_data = {
            "studentName": f"{TEST_PREFIX}Convert_{uuid.uuid4().hex[:6]}",
            "parentName": f"{TEST_PREFIX}ConvertParent",
            "phone": "9876543210",
            "grade": "Class 11 (IIT-JEE)",
            "timeSlot": "Morning (10:00 AM - 12:00 PM)"
        }
        
        create_response = requests.post(f"{BASE_URL}/api/demo-bookings", json=booking_data)
        assert create_response.status_code == 200
        booking_id = create_response.json()["bookingId"]
        
        # Convert to enrollment
        convert_response = requests.post(
            f"{BASE_URL}/api/admin/convert-to-enrollment?booking_id={booking_id}"
        )
        assert convert_response.status_code == 200
        
        data = convert_response.json()
        assert data["success"] == True
        assert "enrollmentId" in data
        
        # Verify enrollment created
        enrollments_response = requests.get(f"{BASE_URL}/api/enrollments")
        enrollments = enrollments_response.json()["enrollments"]
        found = any(e["id"] == data["enrollmentId"] for e in enrollments)
        assert found, "Enrollment not found after conversion"
        
        # Verify booking status changed to converted
        bookings_response = requests.get(f"{BASE_URL}/api/demo-bookings")
        bookings = bookings_response.json()["bookings"]
        converted_booking = next((b for b in bookings if b["id"] == booking_id), None)
        assert converted_booking["status"] == "converted"
        
        print(f"✓ Demo booking {booking_id} converted to enrollment {data['enrollmentId']}")
    
    def test_convert_nonexistent_booking(self):
        """Test converting non-existent booking returns 404"""
        fake_id = f"nonexistent_{uuid.uuid4().hex}"
        response = requests.post(
            f"{BASE_URL}/api/admin/convert-to-enrollment?booking_id={fake_id}"
        )
        assert response.status_code == 404
        
        print("✓ Non-existent booking conversion correctly returns 404")


class TestAdminEnrollmentUpdate:
    """Admin enrollment update tests"""
    
    def test_update_enrollment_status(self):
        """Test updating enrollment status"""
        # First create a demo and convert to enrollment
        booking_data = {
            "studentName": f"{TEST_PREFIX}EnrollUpdate_{uuid.uuid4().hex[:6]}",
            "parentName": f"{TEST_PREFIX}Parent",
            "phone": "9876543210",
            "grade": "Class 10",
            "timeSlot": "Evening (4:00 PM - 6:00 PM)"
        }
        
        create_response = requests.post(f"{BASE_URL}/api/demo-bookings", json=booking_data)
        booking_id = create_response.json()["bookingId"]
        
        convert_response = requests.post(
            f"{BASE_URL}/api/admin/convert-to-enrollment?booking_id={booking_id}"
        )
        enrollment_id = convert_response.json()["enrollmentId"]
        
        # Update enrollment status to inactive
        update_response = requests.patch(
            f"{BASE_URL}/api/admin/enrollments/{enrollment_id}?status=inactive"
        )
        assert update_response.status_code == 200
        
        data = update_response.json()
        assert data["success"] == True
        
        # Verify status changed
        enrollments_response = requests.get(f"{BASE_URL}/api/enrollments")
        enrollments = enrollments_response.json()["enrollments"]
        updated_enrollment = next((e for e in enrollments if e["id"] == enrollment_id), None)
        assert updated_enrollment["status"] == "inactive"
        
        print(f"✓ Enrollment {enrollment_id} status updated to inactive")
    
    def test_update_nonexistent_enrollment(self):
        """Test updating non-existent enrollment returns 404"""
        fake_id = f"nonexistent_{uuid.uuid4().hex}"
        response = requests.patch(
            f"{BASE_URL}/api/admin/enrollments/{fake_id}?status=inactive"
        )
        assert response.status_code == 404
        
        print("✓ Non-existent enrollment correctly returns 404")


class TestAdminPayments:
    """Admin payments endpoint tests"""
    
    def test_get_admin_payments(self):
        """Test fetching admin payments with enrollment data"""
        response = requests.get(f"{BASE_URL}/api/admin/payments")
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] == True
        assert "payments" in data
        assert isinstance(data["payments"], list)
        
        # If there are payments, verify structure
        if len(data["payments"]) > 0:
            payment = data["payments"][0]
            expected_fields = ["id", "studentName", "paymentStatus", "amount"]
            for field in expected_fields:
                assert field in payment, f"Missing field: {field}"
        
        print(f"✓ Fetched {len(data['payments'])} payments")


class TestEdgeCases:
    """Edge case and validation tests"""
    
    def test_demo_booking_missing_fields(self):
        """Test demo booking with missing required fields"""
        incomplete_data = {
            "studentName": "Test Student"
            # Missing other required fields
        }
        
        response = requests.post(f"{BASE_URL}/api/demo-bookings", json=incomplete_data)
        # Should return 422 for validation error
        assert response.status_code == 422
        
        print("✓ Missing fields correctly rejected with 422")
    
    def test_payment_order_missing_amount(self):
        """Test payment order without amount"""
        incomplete_data = {
            "currency": "INR"
        }
        
        response = requests.post(f"{BASE_URL}/api/create-payment-order", json=incomplete_data)
        # Should return 422 for validation error
        assert response.status_code == 422
        
        print("✓ Missing amount correctly rejected with 422")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
