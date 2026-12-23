 Auth 


### 1. User Authentication
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Access token and refresh token mechanism.
- Automatic access token renewal.
- Secure cookie-based token storage.

### 2. Email Verification
- Email verification through a unique verification link.
- Verification token validation.
- Prevents unverified users from accessing protected functionality.

### 3. Two-Factor Authentication (2FA)
- Email-based OTP verification.
- OTP validation before completing the authentication process.
- Time-limited OTP verification.

### 4. CSRF Protection
- CSRF token generation and validation.
- CSRF token sent through a custom request header.
- Protects state-changing requests against Cross-Site Request Forgery attacks.

### 5. Role-Based Access Control (RBAC)
- Role-based authorization.
- Separate access permissions for different user roles.
- Protected admin routes.
- Middleware-based authorization checks.

### 6. Session Management
- Redis-backed authentication session/token management.
- Refresh token tracking.
- Token expiration handling.
- Logout and session invalidation.

### 7. Rate Limiting
- IP-based rate limiting +
- Email-based rate limiting.
- Helps prevent brute-force attacks and repeated authentication attempts.

---

