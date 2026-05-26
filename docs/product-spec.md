# Auth HAR Analyzer — Product Spec (Local‑First)

## Positioning

HAR analyzer optimized for auth troubleshooting.

## Supported Domains

- OAuth2
- OIDC
- Basic SAML
- Sessions
- Cookies
- Protected APIs
- Browser auth/security signals

## Users

- Developers
- Support Engineers
- IAM / Security Engineers
- CIAM Consultants

## MVP Features

### HAR Upload

Load HAR locally in browser.

### Entries list view

show: method, url, status, response time in ms
on click: side panel shows tabbed view of full request response details 

### Auth Filter toogle

Hides:

- js
- css
- images
- fonts
- analytics
- sockets
- static assets

Keep:

- authorize
- token
- redirects
- callbacks
- cookies
- iframes
- protected APIs
- security signals

### Protocol Support

- OAuth2
- OIDC
- Basic SAML

### Provider Detection

- Auth0
- Okta
- Azure AD

### Token Intelligence

Decode, validate, compare lifecycle.

### Cookie Intelligence

SameSite, Secure, expiration, cross-site analysis.

### Findings Engine

Observed Issue → Evidence → Remediation

### Optional AI

BYO API Key.

No raw HAR sent externally.
