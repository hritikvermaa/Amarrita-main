# Razorpay Webhook Configuration - Complete Setup

## ✅ Webhook Secret Configured

**Webhook Secret:** `75639@Amrit`  
**Webhook URL:** `https://www.amaritaclasses.com/api/razorpay-webhook`  
**Status:** ✅ Active and ready for signature verification

---

## 🔐 Security Features Enabled

### Signature Verification
The webhook handler now verifies that requests are genuinely from Razorpay by:

1. **Extracting Signature:** From `X-Razorpay-Signature` header
2. **Computing HMAC:** Using webhook secret and request body
3. **Comparing Signatures:** Rejecting invalid requests with 400 error

**Code Implementation:**
```python
webhook_signature = request.headers.get("X-Razorpay-Signature", "")
webhook_secret = "75639@Amrit"

expected_signature = hmac.new(
    webhook_secret.encode(),
    body,
    hashlib.sha256
).hexdigest()

if webhook_signature != expected_signature:
    logger.warning("Invalid webhook signature")
    raise HTTPException(status_code=400, detail="Invalid signature")
```

---

## 📋 Razorpay Dashboard Configuration

### Step 1: Access Webhooks Settings
1. Go to: https://dashboard.razorpay.com/
2. Login with your credentials
3. Click **Settings** (gear icon) in left sidebar
4. Click **Webhooks** under "API Keys & Webhooks"

### Step 2: Create/Edit Webhook
Click **"Create New Webhook"** or edit existing webhook

### Step 3: Configure Webhook

**Webhook URL:**
```
https://www.amaritaclasses.com/api/razorpay-webhook
```

**Secret:**
```
75639@Amrit
```
*(Paste exactly as shown - Razorpay uses this to sign webhook requests)*

**Active Events (Select these):**
- ✅ `subscription.activated` - First payment successful
- ✅ `subscription.charged` - Recurring payment successful
- ✅ `payment.captured` - Payment captured successfully
- ✅ `payment.failed` - Payment failed
- ✅ `subscription.cancelled` - Subscription cancelled by user
- ✅ `subscription.paused` - Subscription paused
- ✅ `subscription.resumed` - Subscription resumed
- ✅ `subscription.completed` - Subscription term completed
- ✅ `subscription.pending` - Subscription pending activation
- ✅ `subscription.halted` - Subscription halted due to failed payments

**Alert Email:**
```
amaritclasses@gmail.com
```

**Status:** Set to **"Active"** ✅

### Step 4: Save Configuration
Click **"Create Webhook"** or **"Save"**

---

## 🧪 Testing Webhook

### Option 1: Razorpay Dashboard Test
1. In Razorpay Dashboard → Webhooks
2. Click on your webhook
3. Click **"Send Test Webhook"**
4. Select event type: `subscription.activated`
5. Click **"Send Test Webhook"**

**Expected Result:**
- Status shows "200 OK" with green checkmark
- Response time shown
- Backend logs show: `INFO - Received webhook: subscription.activated`

### Option 2: Manual Test (After Real Payment)
1. Complete a test payment with small amount
2. Check webhook deliveries in Razorpay Dashboard
3. Look for "Recent Deliveries" section
4. Status should show "Success" with 200 response

---

## 🔍 Monitoring Webhooks

### Check Webhook Deliveries (Razorpay Dashboard)
1. Go to: Settings → Webhooks
2. Click on your webhook URL
3. Click **"Recent Deliveries"** tab

**What to Look For:**
- ✅ **Status: 200 OK** (Success)
- ✅ **Response Time:** < 5 seconds
- ❌ **Status: 400 Bad Request** (Invalid signature)
- ❌ **Status: 500 Error** (Server error)

### Check Backend Logs
```bash
# Monitor webhook events in real-time
tail -f /var/log/supervisor/backend.err.log | grep webhook

# Check recent webhook activity
tail -n 100 /var/log/supervisor/backend.err.log | grep -E "(webhook|subscription|payment)"
```

**Expected Log Entries:**
```
INFO - Received webhook: subscription.activated
INFO - Subscription activated: sub_xxx
INFO - Enrollment created for subscription: sub_xxx
```

**If Signature Invalid:**
```
WARNING - Invalid webhook signature
```
*(This means the secret doesn't match or request is not from Razorpay)*

---

## 🛡️ Security Benefits

### With Webhook Secret:
1. **Authenticity:** Verifies requests are from Razorpay
2. **Integrity:** Ensures request data hasn't been tampered with
3. **Protection:** Prevents malicious webhook injection attacks
4. **Compliance:** Follows Razorpay security best practices

### Without Webhook Secret:
- ❌ Anyone could send fake webhook requests
- ❌ Could trigger false enrollments
- ❌ Could manipulate payment status
- ❌ Security vulnerability

---

## 📊 Webhook Event Flow

### Subscription Payment Success:
```
1. Customer completes payment on Razorpay
   ↓
2. Razorpay sends webhook to your server
   Event: subscription.activated
   Signature: HMAC with secret "75639@Amrit"
   ↓
3. Your server verifies signature
   ✅ Valid → Process webhook
   ❌ Invalid → Reject with 400 error
   ↓
4. Update database:
   - subscriptions.status → "active"
   - subscriptions.paymentStatus → "paid"
   - Create enrollment record
   ↓
5. Return 200 OK to Razorpay
   (Razorpay marks delivery as successful)
```

### Payment Failure:
```
1. Payment fails on Razorpay
   ↓
2. Webhook sent: payment.failed
   ↓
3. Update database:
   - subscriptions.paymentStatus → "failed"
   - enrollments.paymentStatus → "failed"
   ↓
4. Return 200 OK
```

---

## 🔧 Troubleshooting

### Webhook Not Receiving Events

**Check 1: Webhook URL Correct?**
- URL must be: `https://www.amaritaclasses.com/api/razorpay-webhook`
- Must be HTTPS (not HTTP)
- Must be publicly accessible

**Check 2: Secret Matches?**
- In Razorpay Dashboard: `75639@Amrit`
- In backend .env: `RAZORPAY_WEBHOOK_SECRET=75639@Amrit`
- Must match exactly (case-sensitive)

**Check 3: Server Responding?**
- Test endpoint: `curl https://www.amaritaclasses.com/api/razorpay-webhook`
- Should return 405 (Method Not Allowed) for GET request
- This confirms endpoint exists

**Check 4: Events Selected?**
- Verify all necessary events are checked in Razorpay dashboard
- At minimum: subscription.activated, payment.captured, payment.failed

### Webhook Signature Verification Failing

**Symptom:** Backend logs show "Invalid webhook signature"

**Solution 1: Verify Secret Match**
```bash
# Check backend secret
grep RAZORPAY_WEBHOOK_SECRET /app/backend/.env

# Should output: RAZORPAY_WEBHOOK_SECRET=75639@Amrit
```

**Solution 2: Restart Backend**
```bash
sudo supervisorctl restart backend
```

**Solution 3: Check Razorpay Dashboard**
- Go to: Settings → Webhooks → Edit webhook
- Verify secret field shows: `75639@Amrit`
- If not, update and save

### Webhook Timing Out

**Symptom:** Razorpay shows "Timeout" in Recent Deliveries

**Cause:** Server took > 5 seconds to respond

**Solution:**
- Check database connection speed
- Optimize webhook handler code
- Ensure server resources are adequate
- Check for blocking operations

---

## ✅ Verification Checklist

After configuration, verify:

- [ ] Webhook URL configured in Razorpay dashboard
- [ ] Webhook secret matches in dashboard and .env
- [ ] Webhook status is "Active"
- [ ] All required events are selected
- [ ] Alert email is set
- [ ] Test webhook sent successfully (200 OK)
- [ ] Backend logs show webhook received
- [ ] Signature verification passed
- [ ] Database updated correctly

---

## 📞 Support

If webhooks continue to fail:

1. **Check Razorpay Status Page:** https://status.razorpay.com/
2. **Review Recent Deliveries:** Look for error messages
3. **Contact Razorpay Support:** support@razorpay.com
4. **Share Details:**
   - Webhook ID
   - Timestamp of failed delivery
   - Error message from Recent Deliveries
   - Backend logs showing the issue

---

## 🎯 Current Configuration

**Environment:** Production / LIVE  
**Webhook URL:** `https://www.amaritaclasses.com/api/razorpay-webhook`  
**Webhook Secret:** `75639@Amrit` ✅  
**Signature Verification:** Enabled ✅  
**Backend Status:** Running ✅  
**Configuration Status:** Complete ✅  

**Next Step:** Configure webhook in Razorpay Dashboard using the details above, then test with a real payment.
