# Razorpay Webhook Configuration Guide

## Step-by-Step Instructions:

### 1. Access Razorpay Dashboard
- Go to: https://dashboard.razorpay.com/
- Login with your live credentials

### 2. Navigate to Webhooks
- Click on **Settings** (gear icon in left sidebar)
- Click on **Webhooks** under "API Keys & Webhooks"

### 3. Add Webhook URL
Click **"+ Create New Webhook"** or **"Add New Webhook"**

**Webhook URL:** 
```
https://www.amaritaclasses.com/api/razorpay-webhook
```

### 4. Select Events
Enable these events (check the boxes):

✅ **subscription.activated** - First payment successful
✅ **subscription.charged** - Recurring payment successful  
✅ **payment.captured** - Payment captured
✅ **payment.failed** - Payment failed
✅ **subscription.cancelled** - Subscription cancelled
✅ **subscription.paused** - Subscription paused
✅ **subscription.resumed** - Subscription resumed

### 5. Alert Email (Optional)
Enter your email for webhook failure alerts: amaritclasses@gmail.com

### 6. Active Status
Make sure the webhook status is set to **"Active"**

### 7. Save Webhook
Click **"Create Webhook"** or **"Save"**

### 8. Copy Webhook Secret (Optional but Recommended)
After creating, Razorpay will show a **Webhook Secret**
- Copy this secret
- Add to `/app/backend/.env` as:
  ```
  RAZORPAY_WEBHOOK_SECRET=your_webhook_secret_here
  ```

---

## Testing Webhook Locally

For local testing, you can use ngrok or Razorpay's test webhooks:

1. In Razorpay Dashboard → Webhooks
2. Click on your webhook
3. Click **"Send Test Webhook"**
4. Select event type (e.g., "subscription.activated")
5. Check your backend logs to verify receipt

---

## Verification

After configuration:
1. Status should show **"Active"** with green indicator
2. URL should be: `https://www.amaritaclasses.com/api/razorpay-webhook`
3. Selected events: 7 events minimum
4. Recent deliveries will show after first webhook

---

## Important Notes

- Webhooks are sent from Razorpay servers
- Response must be 200 OK within 5 seconds
- Failed webhooks are retried automatically
- Check "Recent Deliveries" tab to see webhook status
