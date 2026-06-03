export const openApiDocument = {
  openapi: "3.1.0",
  info: {
    title: "ERP Mobile API",
    version: "1.0.0",
    description: "Versioned API contract for mobile clients consuming the ERP system.",
  },
  servers: [{ url: "/api/mobile/v1" }],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer" },
    },
  },
  paths: {
    "/health": {
      get: {
        summary: "Service health check",
        responses: { "200": { description: "Service is healthy" } },
      },
    },
    "/auth/login": {
      post: {
        summary: "Authenticate a user and issue a mobile token",
        requestBody: {
          required: true,
          content: { "application/json": { example: { email: "admin@erp.local", password: "Admin123!" } } },
        },
        responses: { "200": { description: "Authenticated user and bearer token" }, "401": { description: "Invalid credentials" } },
      },
    },
    "/dashboard": {
      get: { summary: "Dashboard overview", security: [{ bearerAuth: [] }], responses: { "200": { description: "Dashboard summary, modules, alerts, and sync status" } } },
    },
    "/sync/status": {
      get: { summary: "Current offline-first sync status", security: [{ bearerAuth: [] }], responses: { "200": { description: "Synced, pending sync, or failed sync state" } } },
    },
    "/sync/run": {
      post: { summary: "Push pending local SQLite changes to Neon", security: [{ bearerAuth: [] }], responses: { "200": { description: "Sync result" }, "400": { description: "Sync cannot run because Neon is not configured or reachable" } } },
    },
    "/customers": {
      get: { summary: "List customers", security: [{ bearerAuth: [] }], responses: { "200": { description: "Customer collection" } } },
      post: { summary: "Create customer", security: [{ bearerAuth: [] }], responses: { "201": { description: "Customer created" } } },
    },
    "/customers/{id}": {
      get: { summary: "Get customer", security: [{ bearerAuth: [] }], responses: { "200": { description: "Customer detail" }, "404": { description: "Customer not found" } } },
      patch: { summary: "Update customer", security: [{ bearerAuth: [] }], responses: { "200": { description: "Customer updated" } } },
      delete: { summary: "Delete customer", security: [{ bearerAuth: [] }], responses: { "204": { description: "Customer deleted" } } },
    },
    "/products": {
      get: { summary: "List products", security: [{ bearerAuth: [] }], responses: { "200": { description: "Product collection" } } },
      post: { summary: "Create product", security: [{ bearerAuth: [] }], responses: { "201": { description: "Product created" } } },
    },
    "/products/{sku}": {
      get: { summary: "Get product", security: [{ bearerAuth: [] }], responses: { "200": { description: "Product detail" }, "404": { description: "Product not found" } } },
      patch: { summary: "Update product", security: [{ bearerAuth: [] }], responses: { "200": { description: "Product updated" } } },
      delete: { summary: "Delete product", security: [{ bearerAuth: [] }], responses: { "204": { description: "Product deleted" } } },
    },
    "/invoices": {
      get: { summary: "List invoices", security: [{ bearerAuth: [] }], responses: { "200": { description: "Invoice collection" } } },
      post: { summary: "Create invoice and reserve inventory", security: [{ bearerAuth: [] }], responses: { "201": { description: "Invoice created" } } },
    },
    "/invoices/{id}": {
      get: { summary: "Get invoice", security: [{ bearerAuth: [] }], responses: { "200": { description: "Invoice detail" }, "404": { description: "Invoice not found" } } },
    },
    "/invoices/{id}/pay": {
      post: { summary: "Mark invoice as paid", security: [{ bearerAuth: [] }], responses: { "200": { description: "Invoice paid" }, "404": { description: "Invoice not found" } } },
    },
  },
};
