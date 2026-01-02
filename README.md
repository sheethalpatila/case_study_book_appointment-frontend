# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)




+----------------+          +-----------------+          +------------------+
|                |          |                 |          |                  |
|     Users      +--------->+   Backend APIs  +--------->+    MongoDB       |
|                |          | (Node.js + JWT) |          | (Users, Slots,   |
|  React Frontend|<---------+                 |<---------+ Appointments)    |
+----------------+          +-----------------+          +------------------+

User Flow:
1. User selects provider → Backend returns available slots
2. User books a slot → Backend validates availability → Slot marked BOOKED
3. User cancels/reschedules → Slot updated and availability released


Database Schemas and their end points 
+----------------+
|      Users     |
+----------------+
| _id: ObjectId  |
| name: string   |
| email: string  |
| password: string|
| role: USER | PROVIDER | ADMIN |
| isActive: bool |
| isDeleted: bool|
| specialization: string |
| experienceYears: number|
| consultationFee: number|
| permissions: []|
+----------------+



GET    /api/providers            → List all providers
GET    /api/providers/:id        → Get provider by ID
GET    /api/providers/withslots  → Get providers with available slots
POST   /api/providers            → Create provider (ADMIN)
PUT    /api/providers/:id        → Update provider (ADMIN)
DELETE /api/providers/:id        → Soft delete provider (ADMIN)




+----------------+
|      Slots     |
+----------------+
| _id: ObjectId  |
| providerId: ObjectId → Users |
| startTime: Date|
| endTime: Date  |
| status: AVAILABLE | BOOKED | BLOCKED |
| appointmentId: ObjectId → Appointments |
+----------------+

GET    /api/slots/provider/:providerId  → Get available slots for provider
GET    /api/slots/my                    → Provider’s own slots
POST   /api/slots                        → Create slots (Provider)
PUT    /api/slots/:id                     → Update slot (Provider)
DELETE /api/slots/:id                     → Delete slot (Provider)
PUT    /api/slots/:id/toggle             → Block/Unblock slot
GET    /api/slots/all                     → Admin: Get all slots


+----------------+
|  Appointments  |
+----------------+
| _id: ObjectId  |
| userId: ObjectId → Users |
| providerId: ObjectId → Users |
| slotId: ObjectId → Slots |
| status: BOOKED | CANCELLED | RESCHEDULED |
| createdAt: Date |
| updatedAt: Date |
+----------------+


GET    /api/appointments/history           → Fetch user’s appointment history
POST   /api/appointments                   → Book appointment
PUT    /api/appointments/:id/reschedule   → Reschedule appointment
DELETE /api/appointments/:id               → Cancel appointment



Data Flow 

User selects provider
   ↓  GET /api/providers/withslots
Backend returns providers with available slots
   ↓
User selects a slot
   ↓  POST /api/appointments { slotId }
Backend validates slot
   ↓
Slot.status = BOOKED
Appointment created
   ↓
User cancels/reschedules
   ↓  DELETE /api/appointments/:id
   ↓  or PUT /api/appointments/:id/reschedule { newSlotId }
Backend updates slot status to AVAILABLE / BOOKED accordingly


