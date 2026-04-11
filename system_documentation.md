# RaktaDaan Nepal: System Documentation

## CHAPTER I: INTRODUCTION

### 1.1 Introduction
RaktaDaan Nepal is a comprehensive, full-stack web application designed to bridge the critical gap between blood donors and seekers in Nepal. Operating as a centralized digital platform, it leverages modern web technologies—a React-based frontend and a robust Laravel backend—to facilitate real-time, location-based matching of blood requests. The system aims to replace traditional, inefficient methods of finding blood donors by providing an immediate, automated matching process that considers both blood group compatibility and geographical proximity.

### 1.2 Problem Statement
In Nepal, securing a specific blood type during medical emergencies often results in panic and a frantic search through social media (like Facebook groups), personal contacts, or manual inquiries at various blood banks. This decentralized, manual process is fraught with delays which can be life-threatening. Existing solutions lack an automated, real-time matching mechanism that connects a seeker instantly with eligible, nearby donors. Furthermore, there is no standardized way to verify donor eligibility (such as tracking the 90-day cooldown period) or to maintain an updated, readily accessible database of active donors.

### 1.3 Objectives
The primary objectives of the RaktaDaan Nepal system are:
- To provide a centralized platform where seekers can effortlessly post urgent blood requests.
- To implement a spatial proximity search (using Haversine distance) that connects seekers with nearby available donors.
- To maintain an active, verified database of blood donors, automatically tracking their donation history and enforcing safety cooldown periods.
- To deliver real-time notifications via WhatsApp utilizing the Meta Cloud API for immediate emergency alerts.
- To offer an intuitive, bilingual (English and Nepali) user interface that is easily accessible to a wide demographic.

### 1.4 Scope and Limitations
**Scope:**
The system encompasses user registration (both donors and seekers), hospital portals, real-time blood request broadcasting to nearby eligible donors, and secure API architecture via Sanctum tokens. It covers web-based interactions and direct automated WhatsApp messaging. 

**Limitations:**
- The system currently relies on self-reported data from donors regarding their health status and previous donations outside of the system.
- Real-time location matching depends heavily on the accuracy of the GPS data provided or selected by the user on the map.
- The platform requires an active internet connection and is currently limited to a web application, lacking a downloadable native mobile application counterpart.

### 1.5 Development Methodology
An Agile software development methodology was adopted for RaktaDaan Nepal. This incremental and iterative approach allowed for the continuous integration of features, starting with core authentication and database design, followed by frontend UI development, and finally, the integration of complex algorithms like spatial matching and WhatsApp notifications. The separation of concerns was strictly maintained by using a RESTful API architecture, decoupling the React frontend logic from the backend Laravel services.

### 1.6 Report Organization
This report is structured into five distinct chapters. Chapter I introduces the project, problem, and objectives. Chapter II delves into the background study and literature review. Chapter III details the system analysis and design, including requirements, feasibility, use cases, and architectural diagrams. Chapter IV focuses on implementation details, tools used, and testing procedures. Finally, Chapter V provides the conclusion, lessons learned during development, and future recommendations.

---

## CHAPTER II: BACKGROUND STUDY AND LITERATURE REVIEW

### 2.1 Background Study
The process of blood donation in Nepal has historically been managed by centralized organizations such as the Nepal Red Cross Society. While they maintain significant and vital blood banks, the communication channel between an emergency seeker in a hospital ward and the bank—or potential voluntary donors—often breaks down during off-hours or severe demographic shortages. The advent of digital communication has shifted this dynamic towards online crowdsourcing, primarily via social media platforms. However, these platforms are not designed for emergency medical logistics, often resulting in outdated information, severe privacy concerns, and unpredictable communication delays.

### 2.2 Literature Review
A review of existing blood management systems reveals a spectrum ranging from fully manual hospital ledgers to basic digital directories and forums. Systems like traditional "Blood Bank Management Systems" focus primarily on inventory rather than actively sourcing new human donors in real-time. Alternative mobile applications in neighboring regions have demonstrated the immense efficacy of real-time crowd matching. 
The broader literature suggests that the most effective systems integrate three key components: 
1. Accurate geographic tagging.
2. Immediate push notifications via channels users already check (like SMS or standard messaging apps).
3. Strict algorithmic enforcement of clinical guidelines (like donor cooldowns to protect health). 
RaktaDaan Nepal successfully builds upon these findings by utilizing a modern technology stack and integrating WhatsApp, which is nearly universally accessible in the target demographic, thereby bypassing the friction of requiring users to download a dedicated app solely for emergency alerts.

---

## CHAPTER III: SYSTEM ANALYSIS AND DESIGN

### 3.1 System Requirements
**Hardware Requirements:**
- **Server:** Minimum 2GB RAM, 20GB SSD for hosting the Laravel application and MySQL database.
- **Client:** Any standard internet-enabled device (Smartphone, Tablet, or PC) with a modern web browser.

**Software Requirements:**
- **Frontend Environment:** Node.js, Vite, React (v18+).
- **Backend Environment:** PHP 8+, Laravel Framework, Composer CLI.
- **Database:** MySQL.
- **Third-Party Integrations:** Meta WhatsApp Business Cloud API, Google Maps API / Leaflet for interactive map routing.

**Non-Functional Requirements:**
- **Security:** User passwords must be heavily hashed via bcrypt, API endpoints secured via Laravel Sanctum, and OTPs constrained by a strict 10-minute expiration window.
- **Performance:** Complex spatial queries must resolve rapidly under load; the system must handle concurrent user requests seamlessly.
- **Usability:** The interface must support dynamic bilingual toggling (English/Nepali) without page reloads to accommodate all users.

### 3.2 Feasibility Study
- **Technical Feasibility:** The selected technical stack (React, Laravel, MySQL) is robust, well-documented, and highly capable of handling the system's stringent requirements. Complex spatial queries are efficiently handled by mathematical functions (Haversine) processed directly at the SQL level.
- **Economic Feasibility:** Leveraging open-source frameworks and the free tier of the Meta WhatsApp API ensures incredibly low initial setup and operational maintenance costs. 
- **Operational Feasibility:** The bilingual interface and straightforward registration flow (breaking forms into manageable steps like placing Patient Ward on Step 3) ensure high adoptability and ease of use among local users, even during high-stress emergencies.

### 3.3 Use Case Description
- **Use Case: Register as User:** A user inputs their personal details, goes through a multi-step form tailored to their role, and verifies their identity.
- **Use Case: Post Blood Request (Seeker):** A registered seeker inputs specific patient details, the strictly required blood group, urgency level, and hospital location via map.
- **Use Case: Search & Match (System):** The backend actively filters available donors based on blood group compatibility and distance to the hospital, automatically dispatching localized notifications.
- **Use Case: Accept Request (Donor):** An eligible donor receives a WhatsApp alert, views request details on their dashboard, and accepts the request, creating a secure digital handshake.
- **Use Case: Complete Donation (Seeker):** Post-donation, the seeker formally confirms receipt of blood, which systematically updates the donor's total donations and triggers their 90-day cooldown timer.

### 3.4 ER Diagram

<br>
<br>

<div style="width: 100%; height: 400px; border: 2px dashed #ccc; display: flex; align-items: center; justify-content: center; color: #888; font-size: 1.2rem;">
[INSERT ER DIAGRAM HERE]
<br><br>
*(Ensure the diagram includes the Users, BloodRequests, Notifications, and OTP tracking tables, highlighting relationships like one-to-many between Users and Requests.)*
</div>

<br>
<br>


### 3.5 Data Flow Diagram

<br>
<br>

<div style="width: 100%; height: 400px; border: 2px dashed #ccc; display: flex; align-items: center; justify-content: center; color: #888; font-size: 1.2rem;">
[INSERT DATA FLOW DIAGRAM (LEVEL 0 and LEVEL 1) HERE]
<br><br>
*(Diagram should illustrate data moving from the User Interface -> Laravel API -> MySQL Database, and the automated Notification flow to the WhatsApp API.)*
</div>

<br>
<br>


### 3.6 System Design
The system employs a standardized Client-Server architecture utilizing a REST API to bridge the gap.
- **Presentation Layer (Frontend):** Developed as a Single Page Application (SPA) using React. State management fluidly handles language localization and user sessions. Components like `RequestCard`, `NotifPanel`, and maps act as dynamic user interfaces.
- **Application Layer (Backend):** Laravel acts as the robust API gateway. It receives incoming JSON requests, strictly validates them against business rules, interacts with the Eloquent models, and returns formulated JSON responses.
- **Data Layer:** A structured MySQL database reliably stores relationships (users, active requests, fulfillment status, auth tokens).
- **External Services Layer:** Systematically interacts with Meta Cloud API for automated messaging and mapping services for processing geographic coordinate data.

### 3.7 Algorithm

<br>
<br>

<div style="width: 100%; height: 400px; border: 2px dashed #ccc; display: flex; align-items: center; justify-content: center; color: #888; font-size: 1.2rem;">
[INSERT ALGORITHM FLOWCHART HERE]
</div>

<br>
<br>

**Selected Core Logical Procedures:**

*1. Spatial Proximity Search (Haversine Distance)*  
Used to algorithmically find donors within an 'n' kilometer radius of the hospital ward.
```text
BEGIN
  dLat = DegreesToRadians(lat2 - lat1)
  dLon = DegreesToRadians(lon2 - lon1)
  
  a = sin²(dLat/2) + cos(radLat1) * cos(radLat2) * sin²(dLon/2)
  c = 2 * atan2(√a, √(1-a))
  
  DistanceInKilometers = 6371 * c
  RETURN DistanceInKilometers
END
```

*2. Donor Cooldown & Eligibility Checking*  
Enforces the mandatory 90-day waiting period to ensure donor safety.
```text
BEGIN
  IF LastDonationDate IS NULL THEN 
      RETURN TRUE (Eligible)
  
  DaysSince = DifferenceInDays(CurrentDate, LastDonationDate)
  
  IF DaysSince >= 90 THEN 
      RETURN TRUE (Eligible)
  ELSE 
      Calculate RemainingTime = (90 - DaysSince)
      RETURN FALSE AND "Please wait [RemainingTime] days"
END
```

---

## CHAPTER IV: IMPLEMENTATION AND TESTING

### 4.1 Tools and Technologies Used
- **Frontend App:** React.js, Vite (build tool/bundler), standard CSS / utility classes for responsive styling.
- **Frontend Libraries:** React-Leaflet (for interactive map views), Axios (for robust asynchronous API requests).
- **Backend API:** Laravel Framework (PHP 8+ architecture), Composer (package dependency management).
- **Database System:** MySQL relational database.
- **Authentication Security:** Laravel Sanctum (Token-based API authentication).
- **External APIs:** Meta WhatsApp Business Cloud API (for instant request notifications), Google Maps API (for resolving accurate location coordinates).

### 4.2 Module Implementation
- **Authentication & Registration Module:** Implements stateless API tokens. Carefully handles the multi-step registration flow, gracefully separating generic user details from complex geographic and patient ward information.
- **Interactive Dashboard Modules:** Distinct dashboards are rendered securely based on user roles. The Donor Dashboard provides users visibility into their calculated eligibility status and allows them to toggle their emergency availability. The Seeker Dashboard empowers users to manage active requests and rapidly identify donors executing a handshake.
- **Automated Notification Engine:** An asynchronous queued service implemented in Laravel that handles HTTP POST requests to the WhatsApp API to reliably broadcast messages like `blood_match_alert` based on system algorithmic matches.
- **Location & Mapping Module:** Seamlessly integrates Leaflet and mapping APIs to render highly interactive map layers where seekers can visually pinpoint hospital locations, which translates down into exact Latitude/Longitude coordinates for backend Haversine sorting.

### 4.3 Testing
- **Unit Testing:** Individual functional atomic units (e.g., date calculation functions determining the 90-day cooldown, complex password hashing implementations) were isolated and tested for completely expected behavioral outputs.
- **Integration Testing:** Core API endpoints—specifically those governing the lifecycle of a request (Create Request -> Dispatch Action -> Donor Accept -> Formally Mark Received)—were systematically tested to ensure database structural integrity is perfectly maintained across state mutations.
- **User Acceptance Testing (UAT):** Methodically conducted to verify the real-world bilingual functionality (ensuring Nepali translation accuracy metrics) and the ultimate usability of the complex multi-step registration forms on dramatically varying screen sizes (testing responsive design principles).

---

## CHAPTER V: CONCLUSION AND FUTURE RECOMMENDATION

### 5.1 Conclusion
RaktaDaan Nepal successfully implements a powerful digital bridge dynamically connecting blood seekers and donors during critical, time-sensitive emergencies. By proactively shifting from a localized manual approach to a highly centralized, algorithmically-driven web application, the system dramatically reduces the agonizing time required to locate a compatible donor. The deep integration of precise spatial mapping with real-time WhatsApp notifications ensures that only highly eligible, nearby personnel are contacted, directly reducing broadcast spam and massively improving the efficiency of the life-saving response mechanisms.

### 5.2 Lessons Learned
- **SQL Spatial Efficiency:** Implementing the complex Haversine geometric formula directly inside SQL queries proved vastly more scalable and computationally efficient than fetching entire user volumes and calculating point distances sequentially on the PHP application server.
- **UX Form Management:** Structurally breaking down the heavy registration friction into a logical 3-step procedural flow significantly improved the final User Experience. It demonstrably reduced mid-form abandonment rates compared to earlier iterations containing a single, monolithic page of inputs.
- **Third-Party API Constraints:** Deep integration with the Meta Cloud API requires rigid adherence to pre-approved message templates, necessitating incredibly careful planning and formatting of the notification structures very early in the development lifecycle to prevent failure scenarios.

### 5.3 Future Enhancements
- **Native Mobile Ecosystem:** Strategically developing fully native React Native applications deployed for both Android and iOS devices to utilize native operating system push notifications, establishing redundancy mechanisms instead of relying exclusively on WhatsApp deliverability.
- **Hospital Blood Bank Data Integration:** Providing secure external APIs for local hospitals to automatically sync their live, physical refrigerated blood inventory straight to the RaktaDaan backend, allowing general users to dynamically query central stock availability before resorting to pinging individual voluntary donors.
- **Predictive Demand Analytics:** Utilizing advanced machine learning ingestion on historical blood request data to proactively predict critical blood shortages in specific regional districts or during historically volatile times of the year, allowing for meticulously planned, proactive donor drive events.
- **Gamification & Social Verification:** Significantly expanding the "Heroes Page" with cryptographically verifiable digital badges or PDF certificates that users can effortlessly share out to social media platforms, intended to further psychologically incentivize and continuously reward voluntary blood donation behavior.
