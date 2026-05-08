# Employee Expense Intranet - Product Requirements Document

## 1. Executive Summary

The Employee Expense Intranet is a React-based single-page application (SPA) designed for internal company use to streamline the expense reporting process. The application allows employees to submit detailed expense reports with multiple line items, save work as drafts, and track approval status through an automated workflow.

### Key Value Propositions
- **Simplified Expense Tracking**: Multi-item expense reports with categorization
- **Draft Workflow**: Save incomplete work and continue later
- **Automated Approval**: No manual intervention required for approvals
- **Internal Demo Ready**: Built-in demo credentials for easy testing

## 2. Product Overview

### 2.1 Target Users
- **Primary**: Regular employees submitting expense reports
- **Secondary**: Internal stakeholders testing/demonstrating the system

### 2.2 Core Use Cases
1. Submit complete expense reports with multiple line items
2. Save incomplete reports as drafts for later completion
3. Edit and update draft reports
4. View all expense reports and their approval status
5. Automatic approval of submitted reports after time threshold
6. Analyze spending patterns through comprehensive insights and analytics

### 2.3 Technical Architecture
- **Frontend**: React 18 SPA with React Router
- **State Management**: React Context API + Custom Hooks
- **Data Persistence**: Browser localStorage (no backend required)
- **Styling**: Modern CSS with responsive design
- **Build Tool**: Vite
- **Charts**: Recharts for data visualization and analytics

## 3. Feature Specifications

### 3.1 Authentication System

#### 3.1.1 Sign-In Interface
- **Purpose**: Secure access to expense reporting system
- **Demo Credentials**: 
  - Email: `demo@company.com`
  - Password: `demo123`
- **User Experience**:
  - Credentials displayed on sign-in page
  - "Use Demo Credentials" button for one-click auto-fill
  - Session persistence via localStorage
  - Automatic redirect to dashboard upon successful authentication

#### 3.1.2 Session Management
- **Persistence**: User sessions maintained across browser refreshes
- **Security**: Demo-only authentication (single hardcoded user)
- **Logout**: Clear session and redirect to sign-in

### 3.2 Expense Report Creation

#### 3.2.1 Multi-Item Reports
Each expense report supports multiple line items with the following structure:

**Report Level Fields:**
- **Title** (required): Descriptive name for the expense report
- **Description** (optional): Overall context or notes

**Item Level Fields (per line item):**
- **Category** (required): Primary classification
  - Accommodation
  - Transportation
  - Meals & Entertainment
  - Office Supplies
  - Conference/Training
  - Other
- **Amount** (required): Monetary value in USD
- **Date** (required): Date the expense was incurred
- **Description** (optional): Specific details about the expense item
- **Receipt** (conditionally required): Digital receipt upload
  - Required if individual item amount ≥ $50
  - Required for ALL items if total expense report ≥ $500
  - Supported formats: PDF, JPG, PNG
  - Maximum file size: 5MB per receipt

#### 3.2.2 Form Validation Rules
- **Report Title**: Must be non-empty for both drafts and submissions
- **For Submission**: All items must have Category, Amount, Date, and Receipt (if required)
- **For Drafts**: Only report title required
- **Amount Validation**: Must be positive number with up to 2 decimal places
- **Date Validation**: Standard date picker with no future date restrictions
- **Receipt Validation**:
  - Required if individual expense item ≥ $50
  - Required for ALL items if total report amount ≥ $500
  - File format must be PDF, JPG, or PNG
  - File size must be ≤ 5MB
  - Cannot submit without required receipts

#### 3.2.3 Dynamic Item Management
- **Add Items**: Users can add unlimited expense items
- **Remove Items**: Items can be removed (minimum 1 item required)
- **Real-time Total**: Automatic calculation and display of total amount
- **Form State**: Maintains item order and data integrity

### 3.3 Draft and Submission Workflow

#### 3.3.1 Draft Functionality
**Purpose**: Allow users to save incomplete work and continue later

**Draft Creation:**
- Click "Save as Draft" button
- Requires only report title
- Status set to `draft`
- `createdAt` timestamp recorded
- `submittedAt` remains null

**Draft Management:**
- Drafts appear in dashboard with "DRAFT" status badge
- "Edit" button available only for draft reports
- Can be modified unlimited times
- Can be deleted only while in draft status
- Shows "Last Modified" timestamp

#### 3.3.2 Submission Process
**Submission Requirements:**
- All items must have required fields (Category, Amount, Date)
- Report title must be present
- At least one complete expense item
- Required receipts uploaded based on amount thresholds:
  - Individual items ≥ $50 must have receipt
  - If total report ≥ $500, ALL items must have receipts

**Submission Effects:**
- Status changes from `draft` to `pending`
- `submittedAt` timestamp recorded
- Report becomes read-only (no further edits allowed)
- Enters auto-approval workflow

### 3.4 Approval System

#### 3.4.1 Automatic Approval Logic
**Business Rule**: All submitted expense reports are automatically approved after 10 minutes

**Implementation Details:**
- **Trigger**: Background process checks every 60 seconds
- **Condition**: Report status is `pending` AND `submittedAt` + 10 minutes < current time
- **Action**: Status changes to `approved`, `approvedAt` timestamp added
- **Scope**: Only applies to submitted reports, not drafts

**Status Flow:**
```
draft → pending → approved
  ↑        ↑         ↑
create   submit   auto-approve
         (10 min timer)
```

#### 4.4.2 Status Definitions
- **`draft`**: Saved but not submitted, editable
- **`pending`**: Submitted, awaiting approval, read-only
- **`approved`**: Automatically approved after 10 minutes, read-only

### 3.5 Dashboard and Reporting

#### 3.5.1 Expense Report List
**Display Format**: Card-based grid layout showing:
- Report title
- Status badge (Draft/Pending/Approved)
- Total amount (calculated from all items)
- Item count
- Relevant timestamp (Last Modified for drafts, Submitted for others)
- Item breakdown with individual amounts and categories

#### 3.5.2 Status-Based Actions
- **Draft Reports**: Show "Edit" button for modifications
- **Submitted/Approved Reports**: Read-only, no edit options
- **Empty State**: Friendly message when no reports exist

### 3.6 Draft Deletion

#### 3.6.1 Delete Functionality
**Purpose**: Allow users to permanently remove draft expense reports

**Deletion Rules:**
- Only draft reports can be deleted
- Submitted/approved reports cannot be deleted
- Confirmation dialog required before deletion
- Action is permanent and cannot be undone

**User Interface:**
- "Delete Draft" button appears only when editing existing draft reports
- Button positioned in secondary action area (below primary actions)
- Red styling to indicate destructive action
- Confirmation dialog: "Are you sure you want to delete this draft expense report? This action cannot be undone."

**Technical Implementation:**
- Validates report status before deletion
- Removes report from localStorage
- Refreshes dashboard after successful deletion
- Error handling for invalid deletion attempts

#### 3.5.3 Real-time Updates
- Dashboard automatically refreshes to show status changes
- Real-time total calculations
- Automatic status badge updates

### 3.7 Spending Insights

#### 3.7.1 Analytics Dashboard
**Purpose**: Provide comprehensive spending analytics and insights for submitted expense reports

**Navigation**:
- Accessible via "Insights" button in dashboard header
- Dedicated full-screen page at `/insights` route
- Back navigation to main dashboard

#### 3.7.2 Summary Statistics
**Six Key Metrics** displayed in responsive grid layout:
- **Total Reports**: Count of all submitted (non-draft) expense reports
- **Total Spent**: Sum of all approved and pending expenses
- **Average Per Report**: Mean expense report amount
- **Average Per Item**: Mean individual expense item amount
- **Largest Report**: Highest single expense report total
- **Most Used Category**: Category with highest total spending

#### 3.7.3 Visual Analytics
**Category Spending Chart**:
- Horizontal bar chart showing spending by expense category
- Categories: Accommodation, Transportation, Meals, Office, Conference, Other
- Sorted by total amount (highest to lowest)
- Interactive tooltips with currency formatting

**Spending Over Time Chart**:
- Line chart showing spending trends by month
- Based on actual expense item dates (not submission dates)
- Monthly aggregation for meaningful timeline view
- Responsive design with proper scaling

#### 3.7.4 Recent Activity
**Last 5 Submitted Reports** with:
- Expense report title
- Submission date
- Total amount with currency formatting
- Status badge (Approved/Pending) with color coding
- Chronological sorting (most recent first)

#### 3.7.5 Data Filtering Rules
- **Inclusion**: Only submitted expense reports (pending + approved status)
- **Exclusion**: Draft reports excluded from all analytics
- **Timeline**: Based on expense item dates for accurate trend analysis
- **Real-time**: Updates automatically when new expenses are submitted

#### 3.7.6 Technical Implementation
- **Charts**: Recharts library for responsive, accessible visualizations
- **Data Processing**: Memoized calculations for performance optimization
- **Responsive Design**: Mobile-friendly layout with adaptive grids
- **Loading States**: Graceful handling of empty or insufficient data
- **Currency Formatting**: Consistent USD formatting throughout

## 4. Data Models

### 4.1 User Object
```typescript
{
  id: string;           // "demo-user"
  email: string;        // "demo@company.com"
  name: string;         // "Demo Employee"
}
```

### 4.2 Expense Report Object
```typescript
{
  id: string;                    // "exp_" + timestamp
  userId: string;                // Reference to user
  title: string;                 // Report title
  description?: string;          // Optional description
  items: ExpenseItem[];          // Array of expense items
  totalAmount: number;           // Calculated total
  status: 'draft' | 'pending' | 'approved';
  createdAt: string;             // ISO timestamp
  submittedAt?: string;          // ISO timestamp (null for drafts)
  approvedAt?: string;           // ISO timestamp (set on approval)
  lastModified: string;          // ISO timestamp
}
```

### 4.3 Expense Item Object
```typescript
{
  id: string;                    // Unique identifier
  description: string;           // Item description
  amount: number;                // Expense amount
  category: string;              // Selected category
  date: string;                  // YYYY-MM-DD format
  receipt?: ReceiptFile;         // Optional receipt file
}
```

### 4.4 Receipt File Object
```typescript
{
  id: string;                    // Unique receipt identifier
  filename: string;              // Original filename
  fileData: string;              // Base64 encoded file data
  mimeType: string;              // File MIME type (image/jpeg, image/png, application/pdf)
  fileSize: number;              // File size in bytes
  uploadedAt: string;            // ISO timestamp of upload
}
```

## 5. Business Rules

### 5.1 Data Validation
1. **Report Title**: Required for all operations (draft and submit)
2. **Item Validation**: For submission, all items must have category, amount, date, and required receipts
3. **Amount Format**: Positive numbers with up to 2 decimal places
4. **Edit Restrictions**: Only draft reports can be modified
5. **Delete Restrictions**: Only draft reports can be deleted
6. **Receipt Requirements**:
   - Individual expense item ≥ $50 requires receipt upload
   - Total report amount ≥ $500 requires receipts for ALL items
   - Accepted formats: PDF, JPG, PNG only
   - Maximum file size: 5MB per receipt
   - Receipt validation occurs before submission

### 5.2 State Transitions
1. **New Report**: Always starts as draft if saved without submission
2. **Draft to Pending**: Occurs on submission with valid data
3. **Pending to Approved**: Automatic after 10-minute timer
4. **No Backwards Transitions**: Cannot revert from pending/approved to draft

### 5.3 Auto-Approval Rules
1. **Timer Start**: Begins when report status changes to `pending`
2. **Duration**: Exactly 10 minutes (600,000 milliseconds)
3. **Check Frequency**: Every 60 seconds via background process
4. **Scope**: Only applies to `pending` status reports

## 6. User Experience Guidelines

### 6.1 Form Design Principles
- **Category First**: Most important field appears first in item forms
- **Required Field Indicators**: Asterisk (*) marks required fields
- **Progressive Enhancement**: Real-time total calculations and validation
- **Mobile Responsive**: Optimized for both desktop and mobile use

### 6.2 Visual Hierarchy
- **Status Badges**: Color-coded for quick recognition
  - Draft: Gray
  - Pending: Yellow/Orange  
  - Approved: Green
- **Action Buttons**: Primary actions (Submit) more prominent than secondary (Draft, Cancel)
- **Information Architecture**: Logical flow from creation to submission to approval

### 6.3 Error Handling
- **Validation Messages**: Clear, actionable error messages
- **Graceful Degradation**: App continues functioning if localStorage has issues
- **User Feedback**: Confirmation messages for successful actions

## 7. Technical Requirements

### 7.1 Browser Compatibility
- Modern browsers supporting ES6+ and localStorage
- Responsive design for mobile and desktop
- No Internet Explorer support required

### 7.2 Performance
- Client-side only (no server dependencies)
- Fast loading with minimal JavaScript bundle
- Efficient re-rendering with React optimization

### 7.3 Data Storage
- All data stored in browser localStorage
- No external database or API dependencies
- Data persists across browser sessions
- Manual data clearing supported via localStorage.clear()

## 8. Security Considerations

### 8.1 Authentication
- Demo-only system with hardcoded credentials
- No real user accounts or password security required
- Session storage in localStorage (appropriate for demo purposes)

### 8.2 Data Privacy
- All data stored locally in user's browser
- No data transmission to external servers
- No sensitive financial data validation required

## 9. Future Considerations

### 9.1 Potential Enhancements
- Real backend integration with database
- Multiple user accounts and role-based access
- ~~Receipt upload functionality~~ ✅ **Implemented**
- Expense policy validation
- ~~Reporting and analytics dashboard~~ ✅ **Implemented**
- Integration with accounting systems
- Advanced analytics (budget tracking, forecasting)
- Export functionality (PDF, CSV reports)
- Email notifications for approvals

### 9.2 Scalability Considerations
- Current localStorage approach suitable for demo/prototype
- Would require backend for production multi-user environment
- Database schema designed to accommodate future features

## 10. Success Metrics

### 10.1 Functional Success
- Users can successfully create multi-item expense reports
- Draft functionality works reliably
- Auto-approval triggers correctly after 10 minutes
- All form validations work as expected

### 10.2 User Experience Success
- Intuitive navigation between draft and submission workflows
- Clear status indication throughout the process
- Responsive design works across devices
- Demo credentials provide easy access for testing

---

*This PRD serves as the definitive guide for the Employee Expense Intranet application's functionality, business logic, and technical implementation.*