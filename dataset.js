export const dataset = [
  {
    "id": "prod-crm",
    "type": "product",
    "name": "CRM with Premium Gating",
    "prompt": "Build a CRM with login, contacts database, search, and a dashboard. There are two roles: Admin and User. Admins can see overall analytics. Basic users can add contacts but are limited to a maximum of 5 contacts. Premium users have unlimited contacts and can make payments to upgrade."
  },
  {
    "id": "prod-ecommerce",
    "type": "product",
    "name": "E-Commerce Supplier Portal",
    "prompt": "Build an e-commerce dashboard with inventory management, product listing, and sales analytics. We need Supplier and Admin roles. Suppliers can add/update their own products and see their sales. Admins can see all products, all sales analytics, and approve new suppliers."
  },
  {
    "id": "prod-task-manager",
    "type": "product",
    "name": "Task Manager (Trello-like)",
    "prompt": "Build a project board with task cards. Roles are Owner, Editor, and Viewer. Owners can manage boards and assign members. Editors can create, move, and edit tasks. Viewers can only view tasks and comment. If a task status changes to Completed, log this transition."
  },
  {
    "id": "prod-healthcare",
    "type": "product",
    "name": "Patient Health Portal",
    "prompt": "Create a healthcare portal. Patients can view their medical history, update personal info, and book appointments. Doctors can search patients, view medical history, write prescriptions, and log diagnoses. Admins manage the doctor directory."
  },
  {
    "id": "prod-school",
    "type": "product",
    "name": "School Grade System",
    "prompt": "Build a school portal with Student, Teacher, and Admin roles. Students can view their grades and course schedule. Teachers can input/update grades for their students. Admins can register new students and teachers, assign classes, and view grade distributions."
  },
  {
    "id": "prod-fitness",
    "type": "product",
    "name": "Fitness Coach & Tracker",
    "prompt": "Build a fitness app. Users log daily workouts and tracks steaks. Standard users only see basic exercises. Premium users get access to premium training video details. Admins can add workouts to the library. If a user achieves a 7-day streak, show a badge."
  },
  {
    "id": "prod-event-tickets",
    "type": "product",
    "name": "Event Ticketing Platform",
    "prompt": "Build an event ticketing system. Guests can browse events. Registered Buyers can purchase tickets. Organizers can create events, manage listings, and scan/validate tickets. Organizers see a sales dashboard with ticket revenue."
  },
  {
    "id": "prod-saas-billing",
    "type": "product",
    "name": "SaaS Team Portal",
    "prompt": "Build a SaaS subscription management app. Team Admins can invite members, view billing history, and change plans. Team Members can access the shared workspace. Gated access: basic plan allows 3 team members, premium allows up to 50."
  },
  {
    "id": "prod-real-estate",
    "type": "product",
    "name": "Real Estate Agent Portal",
    "prompt": "Create a real estate portal. Buyers can search listings and request tours. Agents can post listings, view requested tours, and update listing status. Admins must approve listings before they go public. Gated: basic agents can list 3 properties, premium agents list unlimited."
  },
  {
    "id": "prod-support-helpdesk",
    "type": "product",
    "name": "Customer Support Tickets",
    "prompt": "Build a customer support helpdesk. Customers submit support tickets. Support Staff view tickets, assign to themselves, and reply. Admins view SLA compliance analytics (response times). When a ticket is unassigned for over 24 hours, auto-escalate it."
  },
  {
    "id": "edge-vague",
    "type": "edge",
    "name": "Extremely Vague",
    "prompt": "Make a cool app for a small business."
  },
  {
    "id": "edge-conflicting-auth",
    "type": "edge",
    "name": "Conflicting Auth Roles",
    "prompt": "Build a blog. Admins can only view posts but cannot create them. Guests can write and publish posts. Registered writers cannot view any posts but can delete anyone's posts."
  },
  {
    "id": "edge-incomplete-flow",
    "type": "edge",
    "name": "Incomplete Setup",
    "prompt": "Create an online system where people can register and click a button."
  },
  {
    "id": "edge-ambiguous-roles",
    "type": "edge",
    "name": "Ambiguous Role Names",
    "prompt": "Build an inventory app. Different people have access to different pages based on their level. Level A does item stuff, Level B does other stuff, and normal people can just look."
  },
  {
    "id": "edge-deep-nesting",
    "type": "edge",
    "name": "Excessive Nested Relations",
    "prompt": "A company database where companies have departments, departments have teams, teams have users, users have tasks, tasks have subtasks, subtasks have logs, logs have comments, comments have flags, and flags have authors."
  },
  {
    "id": "edge-no-db",
    "type": "edge",
    "name": "No Database / External State Only",
    "prompt": "A dashboard displaying weather data and current stock prices from outside APIs. Do not save any user inputs, and do not create any tables, but allow changing search cities."
  },
  {
    "id": "edge-logic-loop",
    "type": "edge",
    "name": "Circular Dependency Logic",
    "prompt": "Build a corporate portal. Admins must be verified by Managers, and Managers must be approved by Admins before either can register. Both roles must exist, but neither can log in initially without the other's approval."
  },
  {
    "id": "edge-overconstrained-ui",
    "type": "edge",
    "name": "Overconstrained UI Gating",
    "prompt": "Create an admin portal where the main `/dashboard` page is only accessible to Guests, but the table inside the page `/dashboard` fetches `/api/admin/analytics` which is strictly gated to Admin roles only."
  },
  {
    "id": "edge-no-keys-db",
    "type": "edge",
    "name": "Database Table Without Primary Keys",
    "prompt": "Create a log tracker database. It only needs to store logs containing text and dates. Do not include any IDs, identifiers, keys, or unique numbers in the tables."
  },
  {
    "id": "edge-contradictory-gating",
    "type": "edge",
    "name": "Contradictory Gating Limits",
    "prompt": "Build a task list. Basic free users can add up to 20 tasks, but Premium paying users are restricted to a maximum of 5 tasks total to keep them focused."
  }
];
