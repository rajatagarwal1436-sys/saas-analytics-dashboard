# Email Confirmation Template Setup Guide

## 📧 Custom Email Template Implementation

This guide explains how to configure your custom branded email confirmation template in Supabase.

---

## 🎯 Quick Setup (5 minutes)

### Step 1: Access Supabase Dashboard

1. Go to: https://supabase.com/dashboard/project/wkqltobcxnzohwjlzvgv
2. Navigate to: **Authentication** → **Email Templates**
3. Click on: **"Confirm signup"** template

### Step 2: Replace Template Content

1. **Open the template file**: `email-confirmation-template.html` (in this directory)
2. **Select all content** (Ctrl+A / Cmd+A)
3. **Copy the entire HTML** (Ctrl+C / Cmd+C)
4. **Go back to Supabase** dashboard
5. **Delete existing content** in the template editor
6. **Paste the new template** (Ctrl+V / Cmd+V)
7. **Verify** that `{{ .ConfirmationURL }}` appears in two places
8. **Click Save**

### Step 3: Update Subject Line (Optional)

In the same Supabase template editor:
- **Change subject** to: `"Confirm your SaaS Analytics Dashboard account"`
- Or keep it simple: `"Confirm your email address"`

### Step 4: Test the Template

1. **Create a test account**:
   - Go to: https://saas-analytics-dashboard-one.vercel.app/signup
   - Use a real email address you can access
   - Fill in the signup form

2. **Check your email**:
   - Look for the confirmation email in your inbox
   - Check spam folder if not received within 1-2 minutes
   - Verify the styling matches the dashboard

3. **Test the confirmation**:
   - Click the "Confirm Your Email" button
   - Should redirect to your dashboard login
   - Try logging in with your new account

---

## 🎨 Template Features

### Visual Design
- ✅ Blue gradient header (#3B82F6 → #06B6D4) matching dashboard
- ✅ Clean white content area with rounded corners
- ✅ Professional typography using system fonts
- ✅ Mobile-responsive layout

### Call-to-Action
- ✅ Large gradient button with hover effects
- ✅ Alternative text link for accessibility
- ✅ Clear confirmation instructions

### Content Sections
- ✅ Welcome message
- ✅ "What's Next?" feature highlights
- ✅ Security warning with visual styling
- ✅ Footer with contact information

### Email Client Compatibility
- ✅ Inline CSS for maximum compatibility
- ✅ Table-based layout (works in Outlook, Gmail, etc.)
- ✅ Web-safe fonts with fallbacks
- ✅ No external images (fast loading)

---

## ⚙️ Customization Options

### 1. Change Support Email

Find this line in the template:
```html
<a href="mailto:support@saasanalytics.com" style="color: #3B82F6; text-decoration: none;">support@saasanalytics.com</a>
```

Replace `support@saasanalytics.com` with your actual support email.

### 2. Update Footer Links

Replace `#` placeholders with real URLs:
```html
<a href="#" style="color: #9CA3AF; text-decoration: none;">Privacy Policy</a>
<a href="#" style="color: #9CA3AF; text-decoration: none;">Terms of Service</a>
```

### 3. Add Logo Image (Optional)

Replace the text header with an image:
```html
<!-- Current text header -->
<h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">
    SaaS Analytics
</h1>

<!-- Replace with image -->
<img src="YOUR_LOGO_URL" alt="SaaS Analytics" style="max-width: 200px; height: auto;" />
```

### 4. Modify Expiration Time

Find "24 hours" in the security note and change if needed:
```html
The link will expire in 24 hours.
```

### 5. Update Dashboard URL

If using a custom domain, update:
```html
<a href="https://saas-analytics-dashboard-one.vercel.app" style="color: #9CA3AF; text-decoration: none;">Visit Dashboard</a>
```

---

## ⚠️ Critical Variables

**DO NOT MODIFY THESE Supabase variables:**

- `{{ .ConfirmationURL }}` - Used in button href and fallback link
- Must appear exactly as shown (case-sensitive with spaces)
- Required for email confirmation to work

The variable appears in TWO places:
1. In the button link: `<a href="{{ .ConfirmationURL }}">`
2. In the fallback text link: `{{ .ConfirmationURL }}`

---

## ✅ Verification Checklist

After implementing the template, verify:

- [ ] Email arrives in inbox (not spam folder)
- [ ] Header gradient displays correctly
- [ ] "Confirm Your Email" button is styled with blue gradient
- [ ] Button is clickable
- [ ] Confirmation link works and redirects properly
- [ ] Alternative text link is visible and works
- [ ] Mobile view is responsive (test on phone)
- [ ] Security note displays with yellow background
- [ ] Feature list is formatted correctly
- [ ] Footer links are present
- [ ] Colors match dashboard theme (#3B82F6, #06B6D4)

---

## 🐛 Troubleshooting

### Email not received?
- Check spam/junk folder
- Verify email address is correct
- Check Supabase Auth settings (rate limits, email enabled)
- Wait 2-3 minutes for delivery

### Button doesn't work?
- Verify `{{ .ConfirmationURL }}` variable is intact
- Check Supabase redirect URL settings
- Try the alternative text link

### Styling looks broken?
- Ensure all HTML is copied (no truncation)
- Check for missing closing tags
- Test in different email clients (Gmail, Outlook, etc.)

### Link expires too quickly?
- Check Supabase Auth settings for token expiration
- Default is usually 24 hours
- Update the text in the email if you change this setting

---

## 📝 Other Email Templates to Customize

While you're in Supabase Email Templates, consider customizing these:

1. **Magic Link** - For passwordless login
2. **Invite User** - For team invitations
3. **Reset Password** - For password recovery
4. **Email Change** - For email address changes

Use the same design principles and color scheme for consistency.

---

## 📚 Additional Resources

- [Supabase Email Templates Documentation](https://supabase.com/docs/guides/auth/auth-email-templates)
- [HTML Email Best Practices](https://www.campaignmonitor.com/css/)
- [Email Client CSS Support](https://www.caniemail.com/)

---

## 🎉 Done!

Once implemented and tested, your users will receive beautifully branded confirmation emails that match your SaaS Analytics Dashboard experience.

**Questions or issues?** Check the troubleshooting section above or contact Supabase support.
