# SSOT Registry contact form

This draft adds a footer link, page, and same-origin API proxy. The optional Compose overlay expects a reviewed contact service image built from the shared contact implementation in the Tigrbl site repository. Pin its digest in CONTACT_RELAY_IMAGE after publishing the tested service.

The overlay sets CONTACT_SITE_DOMAIN to ssot-registry.com. Bind CONTACT_SITE_FROM, CONTACT_SITE_TO, and CONTACT_SITE_RELAY_KEY in the protected deployment environment. An unconfigured service fails closed. Confirm the inbox and verify the domain-scoped sender before adding the overlay to the production rollout. Test delivery requires separate approval.
