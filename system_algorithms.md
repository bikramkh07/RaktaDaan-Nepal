# RaktaDaan Nepal: Comprehensive System Algorithms & Workflows

This document contains a complete list of all logical algorithms and procedural workflows used driving the RaktaDaan Nepal platform. All algorithms are presented in standardized pseudo-code for use in project documentation.

## 1. Algorithm: User Authentication & Role-Based Access
**Purpose:** Authenticates users via Sanctum tokens and routes them to the correct dashboard based on their registered role (Donor vs. Seeker vs. Hospital).

```text
Algorithm: AuthenticateUser
Input: Email/Phone, Password, RequestedRole
Output: AuthToken, UserProfile, RedirectDestination

BEGIN
  UserRecord = QueryDatabase(Phone/Email)
  
  IF UserRecord IS NULL THEN
      RETURN Error("User not found")
  END IF
  
  IF VerifyHash(Password, UserRecord.PasswordHash) IS FALSE THEN
      RETURN Error("Invalid Credentials")
  END IF
  
  IF UserRecord.Role != RequestedRole THEN
      RETURN Error("Role Mismatch: Please login through correct portal")
  END IF
  
  AuthToken = GenerateSecureToken()
  SaveSession(UserRecord.ID, AuthToken)
  
  IF RequestedRole == "donor" THEN
      RedirectDestination = "/dashboard-donor"
  ELSE IF RequestedRole == "seeker" THEN
      RedirectDestination = "/dashboard-seeker"
  ELSE
      RedirectDestination = "/hospital-portal"
  END IF
  
  RETURN Success(AuthToken, UserProfile, RedirectDestination)
END
```

---

## 2. Algorithm: Spatial Proximity Search (Haversine Distance)
**Purpose:** Calculates the spherical distance between the seeker's location and available donors or hospitals to sort them by proximity.

```text
Algorithm: CalculateDistance
Input: Location1(lat1, lon1), Location2(lat2, lon2)
Output: DistanceInKilometers

BEGIN
  EarthRadiusKM = 6371
  
  dLat = DegreesToRadians(lat2 - lat1)
  dLon = DegreesToRadians(lon2 - lon1)
  
  radLat1 = DegreesToRadians(lat1)
  radLat2 = DegreesToRadians(lat2)
  
  a = sin²(dLat/2) + cos(radLat1) * cos(radLat2) * sin²(dLon/2)
  c = 2 * atan2(√a, √(1-a))
  
  DistanceInKilometers = EarthRadiusKM * c
  
  RETURN DistanceInKilometers
END
```

---

## 3. Algorithm: Dynamic Data Filtering (Search Algorithm)
**Purpose:** Dynamically filters donors, requests, or hospitals based on multiple criteria (Blood Group, Location, Availability, Urgency).

```text
Algorithm: FilterSystemEntities
Input: 
  Array[Entities], 
  Filters(TargetBlood, TargetDistrict, UrgencyLevel, RequireAvailable)
Output: Array[FilteredEntities]

BEGIN
  ResultSet = Empty Array
  
  FOR EACH entity IN Entities DO
      isValid = TRUE
      
      IF TargetBlood IS NOT NULL AND entity.BloodGroup != TargetBlood THEN
          isValid = FALSE
      END IF
      
      IF TargetDistrict IS NOT NULL AND entity.District != TargetDistrict THEN
          isValid = FALSE
      END IF
      
      IF RequireAvailable == TRUE AND entity.isAvailable == FALSE THEN
          isValid = FALSE
      END IF
      
      IF UrgencyLevel IS NOT NULL AND entity.Urgency != UrgencyLevel THEN
          isValid = FALSE
      END IF
      
      IF isValid == TRUE THEN
          Add entity TO ResultSet
      END IF
  END FOR
  
  Sort ResultSet BY entity.Distance ASCENDING
  
  RETURN ResultSet
END
```

---

## 4. Algorithm: Multi-Step Registration State Management
**Purpose:** Controls the flow of multi-phase registration forms, enforcing local validation before proceeding to database insertion.

```text
Algorithm: ProcessMultiStepRegistration
Input: FormData, CurrentStep
Output: FinalState

BEGIN
  WHILE CurrentStep < TotalSteps DO
      IF CurrentStep == 1 THEN
          IF ValidateAccountDetails(FormData.Name, FormData.Phone, FormData.Password) THEN
              CurrentStep = 2
          ELSE 
              RETURN Validation_Error
          END IF
      END IF
      
      IF CurrentStep == 2 THEN
          IF ValidateLocation(FormData.Province, FormData.District, FormData.City) THEN
              CurrentStep = 3
          ELSE
              RETURN Validation_Error
          END IF
      END IF
      
      IF CurrentStep == 3 THEN
           IF ValidatePatientWard(FormData.PatientWard) THEN
               FinalizeRegistration(FormData)
               CurrentStep = Complete
           ELSE 
               RETURN Validation_Error
           END IF
      END IF
  END WHILE
  
  RETURN Success
END
```

---

## 5. Algorithm: Donor Cooldown & Eligibility Checking
**Purpose:** Ensures donors adhere to safe health guidelines by enforcing a 90-day waiting period between donations.

```text
Algorithm: EvaluateDonorEligibility
Input: DonorID
Output: Boolean (True if eligible, False otherwise)

BEGIN
  donorRecord = FetchDatabase("Donors", DonorID)
  CurrentDate = GetSystemDate()
  
  IF donorRecord.LastDonationDate IS NULL THEN
      donorRecord.isAvailable = TRUE
      RETURN TRUE
  END IF
  
  DaysSinceLast = DifferenceInDays(CurrentDate, donorRecord.LastDonationDate)
  
  IF DaysSinceLast >= 90 THEN
      donorRecord.isAvailable = TRUE
      RETURN TRUE
  ELSE
      donorRecord.isAvailable = FALSE
      DaysRemaining = 90 - DaysSinceLast
      RETURN FALSE (Message: "Eligible in [DaysRemaining] days")
  END IF
END
```

---

## 6. Algorithm: Blood Request Creation & Notification Dispatch
**Purpose:** Validates request details, saves them to the backend, and distributes real-time push notifications to suitable candidates.

```text
Algorithm: DispatchBloodRequest
Input: SeekerData, PatientData, BloodGroup, HospitalLocation, Urgency
Output: BroadcastStatus

BEGIN
  IF MissingRequiredFields(SeekerData, PatientData, HospitalLocation) THEN
      RETURN Error("Required fields missing")
  END IF
  
  NewRequestID = InsertDatabaseRecord("Requests", SeekerData, PatientData, Urgency)
  
  EligibleDonors = FilterSystemEntities(AllDonors, BloodGroup, Patient.District, TRUE)
  
  FOR EACH donor IN EligibleDonors DO
      Distance = CalculateDistance(donor.Location, HospitalLocation)
      
      IF Distance <= ALERT_RADIUS_KM THEN
          IF Urgency == "Urgent" THEN
              CreateNotification(donor.ID, "Urgent: " + BloodGroup + " needed nearby")
          ELSE
              CreateNotification(donor.ID, "Standard: " + BloodGroup + " matched")
          END IF
      END IF
  END FOR
  
  UpdateHospitalDashboardWithRequest(HospitalLocation)
  RETURN Success
END
```

---

## 7. Algorithm: Request Handshake & Donor Acceptance
**Purpose:** Secures the commitment between a matching donor and the requesting seeker.

```text
Algorithm: AcceptBloodRequest
Input: RequestID, DonorID
Output: HandshakeStatus

BEGIN
  IF EvaluateDonorEligibility(DonorID) == FALSE THEN
      RETURN Error("Donor is currently in cooldown period")
  END IF
  
  RequestRecord = FetchDatabase("Requests", RequestID)
  IF RequestRecord.isAccepted == TRUE THEN
      RETURN Error("Request already fulfilled by another donor")
  END IF
  
  // Create handshake
  RequestRecord.isAccepted = TRUE
  RequestRecord.AcceptedBy = DonorID
  UpdateDatabase(RequestRecord)
  
  // Alert Seeker
  DonorData = FetchDatabase("Donors", DonorID)
  CreateNotification(RequestRecord.SeekerID, "Donor " + DonorData.Name + " accepted request. Contact: " + DonorData.Phone)
  
  RETURN Success
END
```

---

## 8. Algorithm: Post-Donation Fulfillment & Metrics Calculation
**Purpose:** To officially close a blood request, increment donor karma/donation counts, and restart the cooldown timer.

```text
Algorithm: CompleteDonation
Input: RequestID, SeekerID
Output: Status

BEGIN
  RequestRecord = FetchDatabase("Requests", RequestID)
  
  // Authorization Check
  IF RequestRecord.SeekerID != SeekerID THEN
      RETURN Error("Unauthorized: Only the creator can mark complete")
  END IF
  
  RequestRecord.isReceived = TRUE
  UpdateDatabase(RequestRecord)
  
  DonorRecord = FetchDatabase("Donors", RequestRecord.AcceptedBy)
  
  // Metric Updates
  DonorRecord.TotalDonations = DonorRecord.TotalDonations + 1
  DonorRecord.LastDonationDate = GetSystemDate()
  DonorRecord.isAvailable = FALSE
  
  UpdateDatabase(DonorRecord)
  RETURN Success
END
```

---

## 9. Algorithm: Real-Time Inventory Control (Hospital Stock)
**Purpose:** Processes atomic increments/decrements for hospital blood bank inventory with concurrency protection.

```text
Algorithm: UpdateHospitalBloodStock
Input: HospitalID, Deltas (Array of BloodGroup changes, e.g., { "A+": +2, "O-": -1 })
Output: UpdatedStockArray

BEGIN
  StartDatabaseTransaction()
  
  CurrentStock = FetchDatabaseWithLock("BloodStocks", HospitalID)
  
  FOR EACH ChangeRequest IN Deltas DO
      BloodGrp = ChangeRequest.Key
      UnitDiff = ChangeRequest.Value
      
      NewTotal = CurrentStock[BloodGrp] + UnitDiff
      
      IF NewTotal < 0 THEN
          RollbackTransaction()
          RETURN Error("Stock cannot be negative for " + BloodGrp)
      ELSE
          CurrentStock[BloodGrp] = NewTotal
          LogStockHistory(HospitalID, BloodGrp, UnitDiff, GetSystemTime())
      END IF
  END FOR
  
  SaveDatabase(CurrentStock)
  CommitTransaction()
  
  RETURN CurrentStock
END
```
