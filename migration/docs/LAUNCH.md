# Launch checklist

- [ ] Complete email/password and Google login, refresh rotation, roles, customer-owned orders and designs, and staff authorization tests.
- [ ] Port storefront catalog, cart and account functionality. Verify mobile accessibility, SEO, metadata, sitemap, robots policy, and Lighthouse performance.
- [ ] Verify catalog prices, laser file quotes, shipping and serviceability, and approve GST calculation and invoice requirements with the business.
- [ ] Publish business-approved privacy, terms, refund/cancellation, and shipping pages. Verify Razorpay onboarding and test-to-live rollout.
- [ ] Verify Razorpay order capture, signed webhook retry behavior, refunds and reconciliation. Replace simulated workflow transitions.
- [ ] Add private asset storage, SVG sanitizer and upload limits, proof review, BullMQ workers, transactional email, and verified 300 DPI RGB/CMYK workflows as applicable.
- [ ] Configure analytics, uptime checks, error monitoring, and log redaction. Establish database and object backup schedules and verify a documented restore.
- [ ] Run negative auth, payment replay, browser E2E, and k6 load tests in staging. Resolve regressions before production promotion.
