
window.onload = function() {
  // Build a system
  var url = window.location.search.match(/url=([^&]+)/);
  if (url && url.length > 1) {
    url = decodeURIComponent(url[1]);
  } else {
    url = window.location.origin;
  }
  var options = {
  "swaggerDoc": {
    "openapi": "3.0.0",
    "info": {
      "title": "Ekinpay API",
      "version": "2.0.0",
      "description": "\nEkinpay V3 — Multi-tenant ISP billing and network management API.\n\n## Authentication\nAll API routes (except `/health/*`) require a Bearer JWT token in the `Authorization` header:\n```\nAuthorization: Bearer <token>\n```\n\n## Rate Limiting\n- General API: 300 req / 10 min per IP\n- Customer actions: 20 req / min per user\n- Login: 20 req / 15 min per IP\n\n## Response Envelope\nSuccessful responses follow:\n```json\n{ \"success\": true, \"data\": { ... }, \"message\": \"Optional message\" }\n```\nError responses:\n```json\n{ \"success\": false, \"message\": \"Human-readable error\", \"details\": {} }\n```\n      ",
      "contact": {
        "name": "Ekinpay Support",
        "email": "support@ekinpay.com"
      }
    },
    "servers": [
      {
        "url": "http://localhost:5000",
        "description": "API Server"
      }
    ],
    "components": {
      "securitySchemes": {
        "bearerAuth": {
          "type": "http",
          "scheme": "bearer",
          "bearerFormat": "JWT"
        }
      },
      "schemas": {
        "SuccessResponse": {
          "type": "object",
          "properties": {
            "success": {
              "type": "boolean",
              "example": true
            },
            "message": {
              "type": "string",
              "example": "Operation completed"
            },
            "data": {
              "type": "object"
            }
          }
        },
        "ErrorResponse": {
          "type": "object",
          "properties": {
            "success": {
              "type": "boolean",
              "example": false
            },
            "message": {
              "type": "string",
              "example": "Error description"
            },
            "details": {
              "type": "object"
            }
          }
        },
        "PaginationMeta": {
          "type": "object",
          "properties": {
            "page": {
              "type": "integer",
              "example": 1
            },
            "limit": {
              "type": "integer",
              "example": 20
            },
            "total": {
              "type": "integer",
              "example": 150
            },
            "totalPages": {
              "type": "integer",
              "example": 8
            },
            "hasNextPage": {
              "type": "boolean",
              "example": true
            },
            "hasPrevPage": {
              "type": "boolean",
              "example": false
            }
          }
        },
        "Customer": {
          "type": "object",
          "properties": {
            "id": {
              "type": "integer"
            },
            "username": {
              "type": "string"
            },
            "fullName": {
              "type": "string"
            },
            "phone": {
              "type": "string"
            },
            "email": {
              "type": "string",
              "nullable": true
            },
            "service": {
              "type": "string",
              "enum": [
                "PPPOE",
                "DHCP",
                "STATIC",
                "HOTSPOT"
              ]
            },
            "status": {
              "type": "string",
              "enum": [
                "on",
                "off",
                "suspended"
              ]
            },
            "expiry": {
              "type": "string",
              "format": "date-time"
            },
            "isOnline": {
              "type": "boolean"
            },
            "createdAt": {
              "type": "string",
              "format": "date-time"
            }
          }
        },
        "Package": {
          "type": "object",
          "properties": {
            "id": {
              "type": "integer"
            },
            "name": {
              "type": "string"
            },
            "type": {
              "type": "string",
              "enum": [
                "PPPOE",
                "DHCP",
                "STATIC",
                "HOTSPOT"
              ]
            },
            "price": {
              "type": "number"
            },
            "rateDown": {
              "type": "integer"
            },
            "rateDownUnit": {
              "type": "string"
            },
            "rateUp": {
              "type": "integer"
            },
            "rateUpUnit": {
              "type": "string"
            },
            "validity": {
              "type": "integer"
            },
            "validityUnit": {
              "type": "string"
            }
          }
        },
        "HealthStatus": {
          "type": "object",
          "properties": {
            "status": {
              "type": "string",
              "enum": [
                "healthy",
                "degraded",
                "unhealthy"
              ]
            },
            "timestamp": {
              "type": "string",
              "format": "date-time"
            },
            "uptime": {
              "type": "integer",
              "description": "Process uptime in seconds"
            },
            "version": {
              "type": "string"
            },
            "checks": {
              "type": "object",
              "properties": {
                "database": {
                  "$ref": "#/components/schemas/CheckResult"
                },
                "redis": {
                  "$ref": "#/components/schemas/CheckResult"
                },
                "memory": {
                  "$ref": "#/components/schemas/CheckResult"
                }
              }
            }
          }
        },
        "CheckResult": {
          "type": "object",
          "properties": {
            "status": {
              "type": "string",
              "enum": [
                "ok",
                "degraded",
                "error"
              ]
            },
            "latencyMs": {
              "type": "integer",
              "nullable": true
            },
            "message": {
              "type": "string",
              "nullable": true
            }
          }
        }
      }
    },
    "security": [
      {
        "bearerAuth": []
      }
    ],
    "tags": [
      {
        "name": "Health",
        "description": "System health and readiness checks"
      },
      {
        "name": "Auth",
        "description": "Authentication and session management"
      },
      {
        "name": "Customers",
        "description": "Customer CRUD and lifecycle actions"
      },
      {
        "name": "Packages",
        "description": "Internet package management"
      },
      {
        "name": "Transactions",
        "description": "Payment and transaction history"
      },
      {
        "name": "Sites",
        "description": "NAS / Router site management"
      }
    ],
    "paths": {
      "/api/v1/acs-clients/bulk-test": {
        "post": {
          "tags": [
            "Acs Clients"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/acs-clients": {
        "get": {
          "tags": [
            "Acs Clients"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Acs Clients"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/acs-clients/{id}": {
        "get": {
          "tags": [
            "Acs Clients"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "put": {
          "tags": [
            "Acs Clients"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Acs Clients"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/acs-clients/{id}/test": {
        "post": {
          "tags": [
            "Acs Clients"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/admin/settings": {
        "get": {
          "tags": [
            "Admin"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "put": {
          "tags": [
            "Admin"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/admin/settings/category/{category}": {
        "get": {
          "tags": [
            "Admin"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "category",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/admin/settings/{key}": {
        "get": {
          "tags": [
            "Admin"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "key",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Admin"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "key",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/analytics": {
        "get": {
          "tags": [
            "Analytics"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/analytics/system": {
        "get": {
          "tags": [
            "Analytics"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/api-health/health": {
        "get": {
          "tags": [
            "Api Health"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/api-health/metrics": {
        "get": {
          "tags": [
            "Api Health"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/api-health/schedulers": {
        "get": {
          "tags": [
            "Api Health"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/api-health/online": {
        "get": {
          "tags": [
            "Api Health"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/api-health/offline": {
        "get": {
          "tags": [
            "Api Health"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/api-health/slow": {
        "get": {
          "tags": [
            "Api Health"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/api-health/refresh": {
        "post": {
          "tags": [
            "Api Health"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/api-health/ping": {
        "post": {
          "tags": [
            "Api Health"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/app/stats": {
        "get": {
          "tags": [
            "App"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/app/versions": {
        "get": {
          "tags": [
            "App"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/app/notifications": {
        "post": {
          "tags": [
            "App"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/app/offers": {
        "get": {
          "tags": [
            "App"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "App"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/app/offers/{id}": {
        "put": {
          "tags": [
            "App"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "App"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/auth/login": {
        "post": {
          "tags": [
            "Auth"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/auth/refresh": {
        "post": {
          "tags": [
            "Auth"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/auth/me": {
        "get": {
          "tags": [
            "Auth"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/auth/logout": {
        "post": {
          "tags": [
            "Auth"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/auth/revoke-tokens": {
        "post": {
          "tags": [
            "Auth"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/auth/forgot-password": {
        "post": {
          "tags": [
            "Auth"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/auth/reset-password": {
        "post": {
          "tags": [
            "Auth"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/auth/change-password": {
        "post": {
          "tags": [
            "Auth"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/auth/profile": {
        "put": {
          "tags": [
            "Auth"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/campaigns": {
        "get": {
          "tags": [
            "Campaigns"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Campaigns"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/campaigns/stats": {
        "get": {
          "tags": [
            "Campaigns"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/campaigns/{id}": {
        "delete": {
          "tags": [
            "Campaigns"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/changelogs": {
        "get": {
          "tags": [
            "Changelogs"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        },
        "post": {
          "tags": [
            "Changelogs"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/changelogs/admin": {
        "get": {
          "tags": [
            "Changelogs"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/changelogs/{id}": {
        "get": {
          "tags": [
            "Changelogs"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "put": {
          "tags": [
            "Changelogs"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Changelogs"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/companies": {
        "get": {
          "tags": [
            "Companies"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Companies"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/companies/{id}": {
        "get": {
          "tags": [
            "Companies"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "put": {
          "tags": [
            "Companies"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Companies"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/companies/{id}/impersonate": {
        "post": {
          "tags": [
            "Companies"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/companies/{id}/plan": {
        "put": {
          "tags": [
            "Companies"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/companies/{id}/status": {
        "put": {
          "tags": [
            "Companies"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/company-settings": {
        "get": {
          "tags": [
            "Company Settings"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "put": {
          "tags": [
            "Company Settings"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/company-settings/category/{category}": {
        "get": {
          "tags": [
            "Company Settings"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "category",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/company-settings/general": {
        "post": {
          "tags": [
            "Company Settings"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/company-settings/sms": {
        "post": {
          "tags": [
            "Company Settings"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/company/settings": {
        "get": {
          "tags": [
            "Company"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "put": {
          "tags": [
            "Company"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/company/settings/category/{category}": {
        "get": {
          "tags": [
            "Company"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "category",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/company/settings/general": {
        "post": {
          "tags": [
            "Company"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/company/settings/sms": {
        "post": {
          "tags": [
            "Company"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/config/acs": {
        "get": {
          "tags": [
            "Config"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Config"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/config/acs/test": {
        "post": {
          "tags": [
            "Config"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/coupons": {
        "get": {
          "tags": [
            "Coupons"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Coupons"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/coupons/validate": {
        "post": {
          "tags": [
            "Coupons"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/coupons/apply": {
        "post": {
          "tags": [
            "Coupons"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/customers": {
        "get": {
          "tags": [
            "Customers"
          ],
          "summary": "List all customers",
          "parameters": [
            {
              "name": "page",
              "in": "query",
              "schema": {
                "type": "integer",
                "default": 1
              }
            },
            {
              "name": "limit",
              "in": "query",
              "schema": {
                "type": "integer",
                "default": 20,
                "maximum": 100
              }
            },
            {
              "name": "search",
              "in": "query",
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "type",
              "in": "query",
              "schema": {
                "type": "string",
                "enum": [
                  "fixed",
                  "hotspot"
                ]
              }
            }
          ],
          "responses": {
            "200": {
              "description": "List of customers",
              "content": {
                "application/json": {
                  "schema": {
                    "allOf": [
                      {
                        "$ref": "#/components/schemas/SuccessResponse"
                      },
                      {
                        "properties": {
                          "data": {
                            "type": "array",
                            "items": {
                              "$ref": "#/components/schemas/Customer"
                            }
                          }
                        }
                      }
                    ]
                  }
                }
              }
            }
          }
        },
        "post": {
          "tags": [
            "Customers"
          ],
          "summary": "Create a new customer",
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "required": [
                    "username",
                    "fullName",
                    "phone",
                    "packageId",
                    "service"
                  ],
                  "properties": {
                    "username": {
                      "type": "string"
                    },
                    "fullName": {
                      "type": "string"
                    },
                    "phone": {
                      "type": "string"
                    },
                    "packageId": {
                      "type": "integer"
                    },
                    "service": {
                      "type": "string",
                      "enum": [
                        "PPPOE",
                        "DHCP",
                        "STATIC",
                        "HOTSPOT"
                      ]
                    },
                    "password": {
                      "type": "string"
                    },
                    "email": {
                      "type": "string"
                    },
                    "address": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": "Customer created"
            },
            "400": {
              "description": "Validation error"
            },
            "409": {
              "description": "Username already exists"
            }
          }
        }
      },
      "/api/v1/customers/utils/next-ip": {
        "get": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/customers/utils/preview-account": {
        "get": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/customers/import": {
        "post": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/customers/sync": {
        "post": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/customers/{id}": {
        "get": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "put": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/customers/{id}/child": {
        "post": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/customers/{id}/refreshes": {
        "post": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/customers/{id}/status": {
        "patch": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/customers/{id}/type": {
        "patch": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/customers/{id}/mac-address": {
        "delete": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/customers/{id}/auto-renewals": {
        "post": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/customers/{id}/extensions": {
        "post": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/customers/{id}/deposits": {
        "post": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/customers/{id}/package": {
        "patch": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/customers/{id}/package-overrides": {
        "post": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/customers/{id}/expiry": {
        "patch": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/customers/{id}/sms": {
        "post": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/customers/{id}/action": {
        "post": {
          "tags": [
            "Customers"
          ],
          "summary": "Perform a customer action",
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "integer"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "required": [
                    "action"
                  ],
                  "properties": {
                    "action": {
                      "type": "string",
                      "enum": [
                        "activate",
                        "pause",
                        "refresh",
                        "deposit",
                        "extend",
                        "edit_expiry",
                        "change_plan",
                        "delete"
                      ]
                    },
                    "amount": {
                      "type": "number",
                      "description": "Required for deposit action"
                    },
                    "months": {
                      "type": "integer",
                      "description": "Required for extend action"
                    }
                  }
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": "Action performed successfully"
            },
            "404": {
              "description": "Customer not found"
            },
            "429": {
              "description": "Rate limit exceeded (20 req/min per user)"
            }
          }
        }
      },
      "/api/v1/customers/{id}/resolve-payment": {
        "post": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/customers/{id}/stk-push": {
        "post": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/customers/{id}/send-sms": {
        "post": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/customers/{id}/invoices": {
        "post": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/customers/stk-status/{checkoutRequestId}": {
        "get": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "checkoutRequestId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/customers/{id}/payments": {
        "post": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/customers/{id}/payments/resolve": {
        "post": {
          "tags": [
            "Customers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/device-status/devices/{deviceId}/status": {
        "put": {
          "tags": [
            "Device Status"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "deviceId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/device-status/connections/sync-status": {
        "post": {
          "tags": [
            "Device Status"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/expenses": {
        "get": {
          "tags": [
            "Expenses"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Expenses"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/expenses/{id}": {
        "put": {
          "tags": [
            "Expenses"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Expenses"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/expenses/{id}/status": {
        "patch": {
          "tags": [
            "Expenses"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/expenses/upload": {
        "post": {
          "tags": [
            "Expenses"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/expiry/trigger": {
        "post": {
          "tags": [
            "Expiry"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/expiry/stats": {
        "get": {
          "tags": [
            "Expiry"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/expiry/failed": {
        "get": {
          "tags": [
            "Expiry"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/expiry/retry": {
        "post": {
          "tags": [
            "Expiry"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/expiry/clean": {
        "post": {
          "tags": [
            "Expiry"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/images/*": {
        "get": {
          "tags": [
            "Images"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/infrastructure/hierarchy": {
        "get": {
          "tags": [
            "Infrastructure"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/infrastructure/path/{onuId}": {
        "get": {
          "tags": [
            "Infrastructure"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "onuId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/infrastructure/validate": {
        "post": {
          "tags": [
            "Infrastructure"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/infrastructure/power-budget/{onuId}": {
        "get": {
          "tags": [
            "Infrastructure"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "onuId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/infrastructure/utilization": {
        "get": {
          "tags": [
            "Infrastructure"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/invoices": {
        "get": {
          "tags": [
            "Invoices"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Invoices"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/invoices/{id}": {
        "put": {
          "tags": [
            "Invoices"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Invoices"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/invoices/renewal/{customerId}": {
        "post": {
          "tags": [
            "Invoices"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "customerId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/invoices/bulk-renewal": {
        "post": {
          "tags": [
            "Invoices"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/invoices/{id}/status": {
        "patch": {
          "tags": [
            "Invoices"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/invoices/{id}/download": {
        "get": {
          "tags": [
            "Invoices"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/jobs/expiry-checks": {
        "post": {
          "tags": [
            "Jobs"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/jobs/queue-stats": {
        "get": {
          "tags": [
            "Jobs"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/jobs/failed": {
        "get": {
          "tags": [
            "Jobs"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/jobs/failed/retries": {
        "post": {
          "tags": [
            "Jobs"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/jobs/completed": {
        "delete": {
          "tags": [
            "Jobs"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/leads": {
        "get": {
          "tags": [
            "Leads"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Leads"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/leads/staff": {
        "get": {
          "tags": [
            "Leads"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/leads/{id}": {
        "put": {
          "tags": [
            "Leads"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Leads"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/leads/{id}/convert": {
        "post": {
          "tags": [
            "Leads"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/libreqos/clients": {
        "get": {
          "tags": [
            "Libreqos"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Libreqos"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/libreqos/clients/test-all": {
        "post": {
          "tags": [
            "Libreqos"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/libreqos/clients/{id}": {
        "get": {
          "tags": [
            "Libreqos"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "put": {
          "tags": [
            "Libreqos"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Libreqos"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/libreqos/clients/{id}/test": {
        "post": {
          "tags": [
            "Libreqos"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/libreqos/stats/dashboard": {
        "get": {
          "tags": [
            "Libreqos"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/libreqos/stats/shaped-devices": {
        "get": {
          "tags": [
            "Libreqos"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/map/items": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/map/items/{id}": {
        "put": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/map/aux/netwatch": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/map/aux/pon-ports": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/map/aux/isp-links": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/map/aux/olt-links": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/map/aux/odc-ports/{id}": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/map/aux/odp-ports/{id}": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/map/aux/olt/{id}/stats": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/map/aux/olt/{id}/vpn": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/map/aux/olt/{id}/vpn-status": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/map/aux/available-devices": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/map/aux/odcs": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/map/aux/odps": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/map/aux/mikrotiks": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/map/aux/olts": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/map/aux/servers": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/map/devices": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/map/devices/recent": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/map/devices/stats": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/map/devices/{id}": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/map/devices/sn/{sn}": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "sn",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/map/devices/{id}/reboot": {
        "post": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/map/devices/sn/{sn}/summon": {
        "post": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "sn",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/map/devices/{id}/summon": {
        "post": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/map/devices/{id}/wifi": {
        "post": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/map/devices/{id}/refresh": {
        "post": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/map/devices/{id}/tags": {
        "post": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/map/devices/{id}/parameters/get": {
        "post": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/map/devices/{id}/parameters/set": {
        "post": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/map/devices/{id}/dhcp": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "put": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/map/devices/{id}/access-control": {
        "put": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/map/devices/{id}/factory-reset": {
        "post": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/map/devices/{id}/download-config": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/map/devices/sn/{sn}/in-map": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "sn",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/map/provisions": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/map/files": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/map/wan-config": {
        "post": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "put": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/map/wan-config/delete": {
        "post": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/map/waypoints": {
        "get": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        },
        "post": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/map/waypoints/{parentId}/{childId}": {
        "delete": {
          "tags": [
            "Map"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          },
          "parameters": [
            {
              "name": "parentId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "childId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/mpesa/register-urls": {
        "post": {
          "tags": [
            "Mpesa"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/mpesa-transactions": {
        "get": {
          "tags": [
            "Mpesa Transactions"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/nas": {
        "get": {
          "tags": [
            "Nas"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/network/fiber-lines": {
        "get": {
          "tags": [
            "Network"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Network"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/network/fiber-lines/{id}": {
        "get": {
          "tags": [
            "Network"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "put": {
          "tags": [
            "Network"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Network"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/network/map-config": {
        "get": {
          "tags": [
            "Network"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "put": {
          "tags": [
            "Network"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/network/nodes": {
        "get": {
          "tags": [
            "Network"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Network"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/network/nodes/{id}": {
        "get": {
          "tags": [
            "Network"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "put": {
          "tags": [
            "Network"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Network"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/network/nodes/{id}/children": {
        "get": {
          "tags": [
            "Network"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/network/nodes/{id}/available-ports": {
        "get": {
          "tags": [
            "Network"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/odf": {
        "post": {
          "tags": [
            "Odf"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "get": {
          "tags": [
            "Odf"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/odf/{id}": {
        "get": {
          "tags": [
            "Odf"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "put": {
          "tags": [
            "Odf"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Odf"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/odf/{id}/ports": {
        "get": {
          "tags": [
            "Odf"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/odf/{id}/ports/{portNumber}": {
        "put": {
          "tags": [
            "Odf"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "portNumber",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/olt/{oltId}/system-info": {
        "get": {
          "tags": [
            "Olt"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "oltId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/olt/{oltId}/uplink-traffic": {
        "get": {
          "tags": [
            "Olt"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "oltId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/olt/{oltId}/port/{port}/stats": {
        "get": {
          "tags": [
            "Olt"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "oltId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "port",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/olt/{oltId}/port/{port}/onus": {
        "get": {
          "tags": [
            "Olt"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "oltId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "port",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/olt/{oltId}/port/{port}/onu/{onuId}": {
        "get": {
          "tags": [
            "Olt"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "oltId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "port",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "onuId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/olt/{oltId}/port/{port}/onu/{onuId}/reboot": {
        "post": {
          "tags": [
            "Olt"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "oltId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "port",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "onuId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/olt/{oltId}/port/{port}/authorize": {
        "post": {
          "tags": [
            "Olt"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "oltId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "port",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/olt-cluster/start": {
        "post": {
          "tags": [
            "Olt Cluster"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/olt-cluster/stop": {
        "post": {
          "tags": [
            "Olt Cluster"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/olt-cluster/add": {
        "post": {
          "tags": [
            "Olt Cluster"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/olt-cluster/remove/{oltId}": {
        "delete": {
          "tags": [
            "Olt Cluster"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "oltId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/olt-cluster/stats": {
        "get": {
          "tags": [
            "Olt Cluster"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/olt-management/models": {
        "get": {
          "tags": [
            "Olt Management"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Olt Management"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/olt-management/brands": {
        "get": {
          "tags": [
            "Olt Management"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Olt Management"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/olt-management/brands/{id}": {
        "put": {
          "tags": [
            "Olt Management"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Olt Management"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/olt-management/models/{id}": {
        "put": {
          "tags": [
            "Olt Management"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Olt Management"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/olt-management/export": {
        "get": {
          "tags": [
            "Olt Management"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/olt-management/import": {
        "post": {
          "tags": [
            "Olt Management"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/packages": {
        "get": {
          "tags": [
            "Packages"
          ],
          "summary": "List all packages with analytics",
          "parameters": [
            {
              "name": "type",
              "in": "query",
              "schema": {
                "type": "string",
                "enum": [
                  "fixed",
                  "hotspot"
                ]
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Packages with revenue and customer stats",
              "content": {
                "application/json": {
                  "schema": {
                    "allOf": [
                      {
                        "$ref": "#/components/schemas/SuccessResponse"
                      },
                      {
                        "properties": {
                          "data": {
                            "type": "array",
                            "items": {
                              "$ref": "#/components/schemas/Package"
                            }
                          }
                        }
                      }
                    ]
                  }
                }
              }
            }
          }
        },
        "post": {
          "tags": [
            "Packages"
          ],
          "summary": "Create a new package",
          "responses": {
            "201": {
              "description": "Package created"
            }
          }
        }
      },
      "/api/v1/packages/{id}": {
        "put": {
          "tags": [
            "Packages"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Packages"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/packages/{id}/sync": {
        "post": {
          "tags": [
            "Packages"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/packages/sync-all": {
        "post": {
          "tags": [
            "Packages"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/payment/initiate": {
        "post": {
          "tags": [
            "Payment"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/payment": {
        "post": {
          "tags": [
            "Payment"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/payment/callback/mpesa": {
        "post": {
          "tags": [
            "Payment"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/payment-settings": {
        "get": {
          "tags": [
            "Payment Settings"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Payment Settings"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/payments/initiate": {
        "post": {
          "tags": [
            "Payments"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/payments": {
        "post": {
          "tags": [
            "Payments"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/payments/callback/mpesa": {
        "post": {
          "tags": [
            "Payments"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/plans": {
        "get": {
          "tags": [
            "Plans"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Plans"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/plans/{id}": {
        "put": {
          "tags": [
            "Plans"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Plans"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/ports/{deviceType}/{deviceId}": {
        "get": {
          "tags": [
            "Ports"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "deviceType",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "deviceId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/ports/available/{deviceType}/{deviceId}": {
        "get": {
          "tags": [
            "Ports"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "deviceType",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "deviceId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/ports/connect": {
        "post": {
          "tags": [
            "Ports"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/ports/disconnect/{connectionId}": {
        "delete": {
          "tags": [
            "Ports"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "connectionId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/ports/trace/{deviceType}/{deviceId}/{portNumber}": {
        "get": {
          "tags": [
            "Ports"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "deviceType",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "deviceId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "portNumber",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/radius/traffic/{username}": {
        "options": {
          "tags": [
            "Radius"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "username",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "get": {
          "tags": [
            "Radius"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "username",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/radius/sessions": {
        "get": {
          "tags": [
            "Radius"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/radius/sessions/{username}/disconnect": {
        "post": {
          "tags": [
            "Radius"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "username",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/referrals": {
        "get": {
          "tags": [
            "Referrals"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/referrals/validate": {
        "post": {
          "tags": [
            "Referrals"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/reports/customer-balance": {
        "get": {
          "tags": [
            "Reports"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/roles": {
        "get": {
          "tags": [
            "Roles"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Roles"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/roles/{id}": {
        "get": {
          "tags": [
            "Roles"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "put": {
          "tags": [
            "Roles"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Roles"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/security/mfa/enable": {
        "post": {
          "tags": [
            "Security"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/security/mfa/verify": {
        "post": {
          "tags": [
            "Security"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/security/mfa/disable": {
        "post": {
          "tags": [
            "Security"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/security/devices": {
        "get": {
          "tags": [
            "Security"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/security/devices/trust": {
        "post": {
          "tags": [
            "Security"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/security/devices/{fingerprint}": {
        "delete": {
          "tags": [
            "Security"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "fingerprint",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/security/locations": {
        "get": {
          "tags": [
            "Security"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/security/locations/trust": {
        "post": {
          "tags": [
            "Security"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/security/events": {
        "get": {
          "tags": [
            "Security"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/security/events/all": {
        "get": {
          "tags": [
            "Security"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/security-notifications": {
        "get": {
          "tags": [
            "Security Notifications"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "put": {
          "tags": [
            "Security Notifications"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/security-notifications/test": {
        "post": {
          "tags": [
            "Security Notifications"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/security-notifications/telegram/chat-id": {
        "get": {
          "tags": [
            "Security Notifications"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/sites": {
        "get": {
          "tags": [
            "Sites"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Sites"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/sites/all": {
        "get": {
          "tags": [
            "Sites"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/sites/dashboard-stats": {
        "get": {
          "tags": [
            "Sites"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/sites/{id}": {
        "get": {
          "tags": [
            "Sites"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "put": {
          "tags": [
            "Sites"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Sites"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/sites/{id}/stats": {
        "get": {
          "tags": [
            "Sites"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/sites/{id}/restore": {
        "post": {
          "tags": [
            "Sites"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/sites/{id}/recover": {
        "post": {
          "tags": [
            "Sites"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/sites/{id}/assign-packages": {
        "post": {
          "tags": [
            "Sites"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/sites/{id}/status": {
        "get": {
          "tags": [
            "Sites"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/sites/{id}/hotspot/download": {
        "post": {
          "tags": [
            "Sites"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/sms-clients/balance": {
        "get": {
          "tags": [
            "Sms Clients"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/sms-clients": {
        "get": {
          "tags": [
            "Sms Clients"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Sms Clients"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/sms-clients/{username}": {
        "put": {
          "tags": [
            "Sms Clients"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "username",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "get": {
          "tags": [
            "Sms Clients"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "username",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/sms-clients/{username}/credits": {
        "post": {
          "tags": [
            "Sms Clients"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "username",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/sms-clients/{username}/credits/remove": {
        "post": {
          "tags": [
            "Sms Clients"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "username",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/staff": {
        "get": {
          "tags": [
            "Staff"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Staff"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/staff/{id}": {
        "get": {
          "tags": [
            "Staff"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "put": {
          "tags": [
            "Staff"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Staff"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/staff/{id}/status": {
        "patch": {
          "tags": [
            "Staff"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/support": {
        "get": {
          "tags": [
            "Support"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Support"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/support/{id}": {
        "get": {
          "tags": [
            "Support"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "put": {
          "tags": [
            "Support"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Support"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/system-expenses": {
        "get": {
          "tags": [
            "System Expenses"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "System Expenses"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/system-expenses/{id}": {
        "put": {
          "tags": [
            "System Expenses"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "System Expenses"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/system-transactions": {
        "get": {
          "tags": [
            "System Transactions"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "System Transactions"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/templates/sms": {
        "get": {
          "tags": [
            "Templates"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Templates"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/templates/sms/{id}": {
        "put": {
          "tags": [
            "Templates"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Templates"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/templates/email": {
        "get": {
          "tags": [
            "Templates"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Templates"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/templates/email/{id}": {
        "put": {
          "tags": [
            "Templates"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Templates"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/templates/whatsapp": {
        "get": {
          "tags": [
            "Templates"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Templates"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/templates/whatsapp/{id}": {
        "put": {
          "tags": [
            "Templates"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Templates"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/tickets": {
        "get": {
          "tags": [
            "Tickets"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        },
        "post": {
          "tags": [
            "Tickets"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/tickets/staff": {
        "get": {
          "tags": [
            "Tickets"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/tickets/{id}": {
        "put": {
          "tags": [
            "Tickets"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Tickets"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/tickets/{id}/convert": {
        "post": {
          "tags": [
            "Tickets"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/transactions/daily": {
        "get": {
          "tags": [
            "Transactions"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/transactions/period": {
        "get": {
          "tags": [
            "Transactions"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/transactions/daily/export": {
        "get": {
          "tags": [
            "Transactions"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/transactions/period/export": {
        "get": {
          "tags": [
            "Transactions"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/transactions/mpesa/export": {
        "get": {
          "tags": [
            "Transactions"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/vendors": {
        "get": {
          "tags": [
            "Vendors"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        },
        "post": {
          "tags": [
            "Vendors"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/vendors/export": {
        "get": {
          "tags": [
            "Vendors"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/vendors/import": {
        "post": {
          "tags": [
            "Vendors"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/vendors/{id}": {
        "get": {
          "tags": [
            "Vendors"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "put": {
          "tags": [
            "Vendors"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Vendors"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/vouchers/groups": {
        "get": {
          "tags": [
            "Vouchers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/vouchers/package/{packageId}": {
        "get": {
          "tags": [
            "Vouchers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "packageId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Vouchers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "packageId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/vouchers/generate": {
        "post": {
          "tags": [
            "Vouchers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/vouchers": {
        "post": {
          "tags": [
            "Vouchers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/vouchers/package/{packageId}/export": {
        "get": {
          "tags": [
            "Vouchers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "packageId",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/vouchers/used": {
        "delete": {
          "tags": [
            "Vouchers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          }
        }
      },
      "/api/v1/vouchers/{id}": {
        "delete": {
          "tags": [
            "Vouchers"
          ],
          "summary": "Auto-generated endpoint",
          "security": [
            {
              "bearerAuth": []
            }
          ],
          "responses": {
            "200": {
              "description": "Success"
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/api/v1/wifi-configs": {
        "get": {
          "tags": [
            "Wifi Configs"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        },
        "post": {
          "tags": [
            "Wifi Configs"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/wifi-configs/export": {
        "get": {
          "tags": [
            "Wifi Configs"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/wifi-configs/import": {
        "post": {
          "tags": [
            "Wifi Configs"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          }
        }
      },
      "/api/v1/wifi-configs/{id}": {
        "get": {
          "tags": [
            "Wifi Configs"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "put": {
          "tags": [
            "Wifi Configs"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        },
        "delete": {
          "tags": [
            "Wifi Configs"
          ],
          "summary": "Auto-generated endpoint",
          "security": [],
          "responses": {
            "200": {
              "description": "Success"
            }
          },
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": {
                "type": "string"
              }
            }
          ]
        }
      },
      "/health": {
        "get": {
          "tags": [
            "Health"
          ],
          "summary": "Full system health check",
          "security": [],
          "responses": {
            "200": {
              "description": "System is healthy or degraded",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/HealthStatus"
                  }
                }
              }
            },
            "503": {
              "description": "System is unhealthy (DB unreachable)"
            }
          }
        }
      },
      "/health/ready": {
        "get": {
          "tags": [
            "Health"
          ],
          "summary": "Readiness probe (DB check only)",
          "security": [],
          "responses": {
            "200": {
              "description": "Ready"
            },
            "503": {
              "description": "Not ready"
            }
          }
        }
      },
      "/health/live": {
        "get": {
          "tags": [
            "Health"
          ],
          "summary": "Liveness probe (process alive)",
          "security": [],
          "responses": {
            "200": {
              "description": "Alive"
            }
          }
        }
      }
    }
  },
  "customOptions": {}
};
  url = options.swaggerUrl || url
  var urls = options.swaggerUrls
  var customOptions = options.customOptions
  var spec1 = options.swaggerDoc
  var swaggerOptions = {
    spec: spec1,
    url: url,
    urls: urls,
    dom_id: '#swagger-ui',
    deepLinking: true,
    presets: [
      SwaggerUIBundle.presets.apis,
      SwaggerUIStandalonePreset
    ],
    plugins: [
      SwaggerUIBundle.plugins.DownloadUrl
    ],
    layout: "StandaloneLayout"
  }
  for (var attrname in customOptions) {
    swaggerOptions[attrname] = customOptions[attrname];
  }
  var ui = SwaggerUIBundle(swaggerOptions)

  if (customOptions.oauth) {
    ui.initOAuth(customOptions.oauth)
  }

  if (customOptions.preauthorizeApiKey) {
    const key = customOptions.preauthorizeApiKey.authDefinitionKey;
    const value = customOptions.preauthorizeApiKey.apiKeyValue;
    if (!!key && !!value) {
      const pid = setInterval(() => {
        const authorized = ui.preauthorizeApiKey(key, value);
        if(!!authorized) clearInterval(pid);
      }, 500)

    }
  }

  if (customOptions.authAction) {
    ui.authActions.authorize(customOptions.authAction)
  }

  window.ui = ui
}
