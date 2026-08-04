// High-fidelity pre-compiled manifests for evaluation fallback and mock-mode
export const mockManifests = {
  "prod-crm": {
    "appName": "PremiumCRM",
    "description": "A contact relationship manager with role-based access controls and contact gating.",
    "auth": {
      "roles": ["admin", "user", "premium"],
      "permissions": {
        "contacts": {
          "admin": ["create", "read", "update", "delete"],
          "user": ["create", "read", "update"],
          "premium": ["create", "read", "update", "delete"]
        }
      }
    },
    "database": {
      "tables": [
        {
          "name": "contacts",
          "fields": [
            { "name": "id", "type": "string", "primary": true, "required": true },
            { "name": "name", "type": "string", "primary": false, "required": true },
            { "name": "email", "type": "string", "primary": false, "required": true },
            { "name": "phone", "type": "string", "primary": false, "required": false }
          ],
          "relations": []
        }
      ]
    },
    "api": {
      "endpoints": [
        {
          "path": "/api/contacts",
          "method": "GET",
          "description": "Fetch list of contacts",
          "authRequired": true,
          "allowedRoles": ["admin", "user", "premium"],
          "requestBody": null,
          "responseSchema": { "type": "array" },
          "dbOperation": { "type": "read", "table": "contacts" }
        },
        {
          "path": "/api/contacts",
          "method": "POST",
          "description": "Add a new contact",
          "authRequired": true,
          "allowedRoles": ["admin", "user", "premium"],
          "requestBody": {
            "fields": [
              { "name": "name", "type": "string", "required": true },
              { "name": "email", "type": "string", "required": true },
              { "name": "phone", "type": "string", "required": false }
            ]
          },
          "responseSchema": { "type": "object" },
          "dbOperation": { "type": "create", "table": "contacts" }
        },
        {
          "path": "/api/contacts",
          "method": "DELETE",
          "description": "Delete a contact",
          "authRequired": true,
          "allowedRoles": ["admin", "premium"],
          "requestBody": null,
          "responseSchema": { "type": "object" },
          "dbOperation": { "type": "delete", "table": "contacts" }
        }
      ]
    },
    "ui": {
      "pages": [
        {
          "path": "/dashboard",
          "name": "Dashboard",
          "layout": "sidebar",
          "allowedRoles": ["admin", "user", "premium"],
          "components": [
            {
              "id": "contact_stats",
              "type": "stat",
              "title": "Contacts Overview",
              "dataSource": "/api/contacts"
            },
            {
              "id": "contact_list",
              "type": "table",
              "title": "My Contacts",
              "dataSource": "/api/contacts",
              "columns": ["name", "email", "phone"]
            }
          ]
        },
        {
          "path": "/add-contact",
          "name": "Add Contact",
          "layout": "sidebar",
          "allowedRoles": ["admin", "user", "premium"],
          "components": [
            {
              "id": "new_contact_form",
              "type": "form",
              "title": "Create Contact Record",
              "dataSource": "/api/contacts",
              "fields": [
                { "name": "name", "type": "text", "label": "Full Name" },
                { "name": "email", "type": "email", "label": "Email Address" },
                { "name": "phone", "type": "text", "label": "Phone Number" }
              ],
              "actions": [
                { "label": "Add Contact", "actionType": "submit", "target": "/api/contacts" }
              ]
            }
          ]
        },
        {
          "path": "/analytics",
          "name": "Admin Analytics",
          "layout": "sidebar",
          "allowedRoles": ["admin"],
          "components": [
            {
              "id": "contacts_analytics",
              "type": "chart",
              "title": "CRM Traffic Distribution",
              "dataSource": "/api/contacts",
              "columns": ["name", "phone"]
            }
          ]
        }
      ]
    },
    "businessLogic": [
      {
        "name": "Basic Limit",
        "trigger": "API_CALL",
        "target": "/api/contacts",
        "condition": "count(contacts) >= 5 && role == 'user'",
        "action": "BLOCK",
        "errorMessage": "Gated Action: Basic plan users are restricted to 5 contacts max. Please upgrade to Premium."
      }
    ]
  },
  "prod-ecommerce": {
    "appName": "SupplierPortal",
    "description": "E-Commerce portal for inventory, products and supplier sales reporting.",
    "auth": {
      "roles": ["admin", "supplier"],
      "permissions": {
        "products": {
          "admin": ["create", "read", "update", "delete"],
          "supplier": ["create", "read", "update"]
        }
      }
    },
    "database": {
      "tables": [
        {
          "name": "products",
          "fields": [
            { "name": "id", "type": "string", "primary": true, "required": true },
            { "name": "name", "type": "string", "primary": false, "required": true },
            { "name": "price", "type": "number", "primary": false, "required": true },
            { "name": "quantity", "type": "number", "primary": false, "required": true }
          ]
        }
      ]
    },
    "api": {
      "endpoints": [
        {
          "path": "/api/products",
          "method": "GET",
          "description": "Get products listing",
          "authRequired": true,
          "allowedRoles": ["admin", "supplier"],
          "dbOperation": { "type": "read", "table": "products" }
        },
        {
          "path": "/api/products",
          "method": "POST",
          "description": "Add inventory item",
          "authRequired": true,
          "allowedRoles": ["admin", "supplier"],
          "dbOperation": { "type": "create", "table": "products" }
        }
      ]
    },
    "ui": {
      "pages": [
        {
          "path": "/inventory",
          "name": "Inventory Management",
          "layout": "sidebar",
          "allowedRoles": ["admin", "supplier"],
          "components": [
            {
              "id": "inventory_table",
              "type": "table",
              "title": "Product Stock",
              "dataSource": "/api/products",
              "columns": ["name", "price", "quantity"]
            }
          ]
        },
        {
          "path": "/add-product",
          "name": "Add Product",
          "layout": "sidebar",
          "allowedRoles": ["admin", "supplier"],
          "components": [
            {
              "id": "product_form",
              "type": "form",
              "title": "Add New Product",
              "dataSource": "/api/products",
              "fields": [
                { "name": "name", "type": "text", "label": "Product Name" },
                { "name": "price", "type": "number", "label": "Unit Price" },
                { "name": "quantity", "type": "number", "label": "Stock Quantity" }
              ],
              "actions": [
                { "label": "Create Product", "actionType": "submit", "target": "/api/products" }
              ]
            }
          ]
        }
      ]
    },
    "businessLogic": []
  },
  "prod-task-manager": {
    "appName": "TrelloBoard",
    "description": "Task management system with Owner, Editor, and Viewer privileges.",
    "auth": {
      "roles": ["owner", "editor", "viewer"],
      "permissions": {
        "tasks": {
          "owner": ["create", "read", "update", "delete"],
          "editor": ["create", "read", "update"],
          "viewer": ["read"]
        }
      }
    },
    "database": {
      "tables": [
        {
          "name": "tasks",
          "fields": [
            { "name": "id", "type": "string", "primary": true, "required": true },
            { "name": "title", "type": "string", "primary": false, "required": true },
            { "name": "status", "type": "string", "primary": false, "required": true }
          ]
        }
      ]
    },
    "api": {
      "endpoints": [
        {
          "path": "/api/tasks",
          "method": "GET",
          "description": "Fetch tasks",
          "authRequired": true,
          "allowedRoles": ["owner", "editor", "viewer"],
          "dbOperation": { "type": "read", "table": "tasks" }
        },
        {
          "path": "/api/tasks",
          "method": "POST",
          "description": "Create task card",
          "authRequired": true,
          "allowedRoles": ["owner", "editor"],
          "dbOperation": { "type": "create", "table": "tasks" }
        }
      ]
    },
    "ui": {
      "pages": [
        {
          "path": "/board",
          "name": "Task Board",
          "layout": "sidebar",
          "allowedRoles": ["owner", "editor", "viewer"],
          "components": [
            {
              "id": "task_list",
              "type": "table",
              "title": "Current Tasks",
              "dataSource": "/api/tasks",
              "columns": ["title", "status"]
            }
          ]
        },
        {
          "path": "/new-task",
          "name": "New Task",
          "layout": "sidebar",
          "allowedRoles": ["owner", "editor"],
          "components": [
            {
              "id": "task_form",
              "type": "form",
              "title": "Add Task Card",
              "dataSource": "/api/tasks",
              "fields": [
                { "name": "title", "type": "text", "label": "Task Description" },
                { "name": "status", "type": "text", "label": "Initial Status (e.g. In Progress)" }
              ],
              "actions": [
                { "label": "Add Task", "actionType": "submit", "target": "/api/tasks" }
              ]
            }
          ]
        }
      ]
    },
    "businessLogic": []
  }
};

// Generates fallback mock schema for items not explicitly predefined
export function generateGenericMock(prompt) {
  const isCrm = prompt.toLowerCase().includes('crm') || prompt.toLowerCase().includes('contact');
  const isEcommerce = prompt.toLowerCase().includes('ecommerce') || prompt.toLowerCase().includes('shop') || prompt.toLowerCase().includes('product') || prompt.toLowerCase().includes('supplier');
  const isTask = prompt.toLowerCase().includes('task') || prompt.toLowerCase().includes('trello') || prompt.toLowerCase().includes('board') || prompt.toLowerCase().includes('todo');

  if (isCrm) return mockManifests["prod-crm"];
  if (isEcommerce) return mockManifests["prod-ecommerce"];
  if (isTask) return mockManifests["prod-task-manager"];

  // Default fallback layout
  return {
    "appName": "GenericCompiledApp",
    "description": "An auto-generated compiler application preview.",
    "auth": {
      "roles": ["admin", "user"],
      "permissions": {
        "items": {
          "admin": ["create", "read", "update", "delete"],
          "user": ["create", "read"]
        }
      }
    },
    "database": {
      "tables": [
        {
          "name": "items",
          "fields": [
            { "name": "id", "type": "string", "primary": true, "required": true },
            { "name": "name", "type": "string", "primary": false, "required": true },
            { "name": "details", "type": "string", "primary": false, "required": false }
          ]
        }
      ]
    },
    "api": {
      "endpoints": [
        {
          "path": "/api/items",
          "method": "GET",
          "description": "Read records",
          "authRequired": true,
          "allowedRoles": ["admin", "user"],
          "dbOperation": { "type": "read", "table": "items" }
        },
        {
          "path": "/api/items",
          "method": "POST",
          "description": "Add record",
          "authRequired": true,
          "allowedRoles": ["admin"],
          "dbOperation": { "type": "create", "table": "items" }
        }
      ]
    },
    "ui": {
      "pages": [
        {
          "path": "/dashboard",
          "name": "Dashboard",
          "layout": "sidebar",
          "allowedRoles": ["admin", "user"],
          "components": [
            {
              "id": "items_table",
              "type": "table",
              "title": "Records Board",
              "dataSource": "/api/items",
              "columns": ["name", "details"]
            }
          ]
        },
        {
          "path": "/admin-portal",
          "name": "Admin Management",
          "layout": "sidebar",
          "allowedRoles": ["admin"],
          "components": [
            {
              "id": "item_form",
              "type": "form",
              "title": "Create Records Entry",
              "dataSource": "/api/items",
              "fields": [
                { "name": "name", "type": "text", "label": "Item Name" },
                { "name": "details", "type": "text", "label": "Item Details" }
              ],
              "actions": [
                { "label": "Submit Item", "actionType": "submit", "target": "/api/items" }
              ]
            }
          ]
        }
      ]
    },
    "businessLogic": []
  };
}
