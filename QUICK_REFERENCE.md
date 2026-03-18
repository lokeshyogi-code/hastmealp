# API Integration - Quick Reference & Examples

## 🎯 Quick Start

### Path to Preferences Tab
```
My Account Page → Tabs → Click "Preferences"
```

### What You'll See
```
1. 🏠 Present Address
   ├── Country (Dropdown)
   ├── State (Dropdown - depends on Country)
   ├── City (Dropdown - depends on State)
   └── Postal Code (Text Input)

2. ⭐ Astronomic Information
   ├── Sun Sign
   ├── Moon Sign
   ├── Time of Birth
   └── City of Birth

3. 💭 Attitude & Behavior
   ├── Affection (Select)
   ├── Humor (Select)
   ├── Political Views (Select)
   └── Religious Service (Select)

4. 💼 Career
   └── (Add multiple career entries)

5. 📚 Education
   └── (Add multiple education entries)
```

## API Endpoints Quick Reference

### 1. Address APIs
```bash
# Get present address
GET /api/member/present/address

# Update address
POST /api/member/address/update
{
  "address_type": "present",
  "country_id": 101,
  "state_id": 33,
  "city_id": 1,
  "postal_code": "303031"
}
```

### 2. Location APIs (Cascading)
```bash
# Get all countries
GET /api/countries
Response: [ { id, name }, ... ]

# Get states for a country
GET /api/member/states/101
Response: [ { id, name }, ... ]

# Get cities for a state
GET /api/member/cities/33
Response: [ { id, name }, ... ]
```

### 3. Astronomic APIs
```bash
# Get astronomic info
GET /api/member/astronomic
Response: {
  "data": {
    "sun_sign": "Aries",
    "moon_sign": "Taurus",
    "time_of_birth": "10:00am",
    "city_of_birth": "jaipur"
  }
}

# Update astronomic info
POST /api/member/astronomic/update
{
  "sun_sign": "Aries",
  "moon_sign": "Taurus",
  "time_of_birth": "10:00am",
  "city_of_birth": "jaipur"
}
```

### 4. Attitude-Behavior APIs
```bash
# Get attitude-behavior
GET /api/member/attitude-behavior
Response: {
  "data": {
    "affection": "very affectionate",
    "humor": "Good sense of humor",
    "political_views": "liberal",
    "religious_service": "regular"
  }
}

# Update attitude-behavior
POST /api/member/attitude-behavior/update
{
  "affection": "very affectionate",
  "humor": "Good sense of humor",
  "political_views": "liberal",
  "religious_service": "regular"
}
```

### 5. Career APIs
```bash
# Get all careers
GET /api/member/career
Response: {
  "data": [
    {
      "id": 2,
      "designation": "ceo",
      "company": "r2a",
      "start": 2022,
      "end": 2025,
      "present": false
    }
  ]
}

# Add career
POST /api/member/career
{
  "designation": "CEO",
  "company": "Tech Company",
  "start": 2022,
  "end": 2025,
  "present": false
}

# Update career
PUT /api/member/career/2
{ ... same as POST ... }

# Delete career
DELETE /api/member/career/2
```

### 6. Education APIs
```bash
# Get all education
GET /api/member/education
Response: {
  "data": [
    {
      "id": 1,
      "degree": "B.Tech",
      "institution": "IIT Delhi",
      "education_start": 2018,
      "education_end": 2022
    }
  ]
}

# Add education
POST /api/member/education
{
  "degree": "B.Tech",
  "institution": "IIT Delhi",
  "education_start": 2018,
  "education_end": 2022
}

# Update education
PUT /api/member/education/1
{ ... same as POST ... }

# Delete education
DELETE /api/member/education/1
```

## Code Examples

### Using the API Service

```tsx
// Import the API services
import { 
  addressApi, 
  locationApi, 
  astronomicApi,
  attitudeBehaviorApi,
  careerApi,
  educationApi
} from '@/lib/matrimonialApi'

// Example 1: Get Countries
const countries = await locationApi.getCountries()

// Example 2: Get States by Country
const states = await locationApi.getStates(101)

// Example 3: Update Address
await addressApi.updateAddress({
  address_type: 'present',
  country_id: 101,
  state_id: 33,
  city_id: 1,
  postal_code: '303031'
})

// Example 4: Get and Update Astronomic Info
const astroInfo = await astronomicApi.getAstronomicInfo()
await astronomicApi.updateAstronomicInfo({
  sun_sign: 'Aries',
  moon_sign: 'Taurus',
  time_of_birth: '10:00am',
  city_of_birth: 'jaipur'
})

// Example 5: Create Career
await careerApi.createCareer({
  designation: 'CEO',
  company: 'Tech Company',
  start: 2022,
  end: 2025,
  present: false
})

// Example 6: Delete Career
await careerApi.deleteCareer(2)
```

### Using the Components

```tsx
// Import components
import {
  AddressSection,
  AstronomicSection,
  AttitudeBehaviorSection,
  CareerSection,
  EducationSection
} from '@/components/account-sections'

// Use in your page
export default function MyPage() {
  return (
    <div className="space-y-6">
      <AddressSection />
      <AstronomicSection />
      <AttitudeBehaviorSection />
      <CareerSection />
      <EducationSection />
    </div>
  )
}
```

## Cascading Dropdown Example (Address)

```
Step 1: User selects Country (ID: 101)
├── API Call: GET /api/member/states/101
└── Get States: [ {id: 33, name: "Rajasthan"}, ... ]

Step 2: User selects State (ID: 33)
├── API Call: GET /api/member/cities/33
└── Get Cities: [ {id: 1, name: "Alwar"}, ... ]

Step 3: User selects City (ID: 1)
└── City: "Alwar"

Step 4: User enters Postal Code (303031)
└── Postal Code: "303031"

Step 5: User clicks Save
├── API Call: POST /api/member/address/update
├── Body: {
│   "address_type": "present",
│   "country_id": 101,
│   "state_id": 33,
│   "city_id": 1,
│   "postal_code": "303031"
├── Response: { result: true, ... }
└── Success Toast: "Address updated successfully"
```

## Select Options Reference

### Affection Options
- Very Affectionate
- Affectionate
- Moderate
- Reserved

### Humor Options
- Good Sense of Humor
- Average
- No Humor

### Political Views Options
- Liberal
- Moderate
- Conservative
- No Interest

### Religious Service Options
- Regular
- Occasional
- Never

## Error Messages

| Error | Meaning | Solution |
|-------|---------|----------|
| "Country not found" | Invalid country ID | Select valid country |
| "State not found" | Invalid state ID | Select valid state |
| "City not found" | Invalid city ID | Select valid city |
| "No authorization" | Missing/invalid token | Login again |
| "Network error" | API unreachable | Check internet |
| "Validation failed" | Invalid data | Check form fields |

## Common Workflows

### Workflow 1: Update Address
```
1. Navigate to My Account
2. Click "Preferences" tab
3. Find "🏠 Present Address" section
4. Click "Edit" button
5. Select Country → State → City from dropdowns
6. Enter Postal Code
7. Click "Save Address"
8. See success message
9. Data saved to database
```

### Workflow 2: Add Career
```
1. Navigate to My Account
2. Click "Preferences" tab
3. Find "💼 Career" section
4. Click "Add Career" button
5. Fill form:
   - Designation: "Software Engineer"
   - Company: "Tech Corp"
   - Start: 2022
   - End: 2024
   - Uncheck "Currently working" if not current
6. Click "Add Career"
7. See career added to list
8. Repeat to add more careers
9. Click trash icon to delete
```

### Workflow 3: Edit Astronomical Info
```
1. Navigate to My Account
2. Click "Preferences" tab
3. Find "⭐ Astronomic Information" section
4. Click "Edit" button
5. Update fields:
   - Sun Sign
   - Moon Sign
   - Time of Birth
   - City of Birth
6. Click "Save"
7. Data persisted
```

## Debugging Tips

### Issue: Dropdowns not loading states
**Solution**: Check if country ID is valid and API returns data

### Issue: Save button disabled
**Solution**: Check if all required fields are filled

### Issue: API errors
**Solution**: Check:
- Internet connection
- Token validity
- API endpoint URL
- Request body format

### Issue: Cascading not working
**Solution**: Ensure:
- Country selected first
- Wait for states to load
- Then select state
- Then city will load

## Performance Tips

1. **Minimize API calls**: Countries loaded once on component mount
2. **Efficient state updates**: Only update when necessary
3. **Debounce search**: Consider debouncing if search added
4. **Cache responses**: Reuse country/state data

## Security Notes

- All API calls include Bearer token
- Data encrypted in transit (HTTPS)
- No sensitive data stored in localStorage
- XSS protection via React's built-in escaping
- CSRF tokens handled by API

## Browser DevTools Commands

```javascript
// Check token in localStorage
localStorage.getItem('token')

// Check user data
JSON.parse(localStorage.getItem('user'))

// Clear cache if needed
localStorage.clear()
```

## Files to Remember

| File | Purpose |
|------|---------|
| `/lib/matrimonialApi.ts` | All API calls |
| `/components/account-sections.tsx` | All components |
| `/app/my-account/page.tsx` | Main page (imports components) |
| `/API_INTEGRATION.md` | Detailed documentation |
| `/IMPLEMENTATION_GUIDE.md` | Developer guide |

## Next Steps

1. ✅ Integration complete
2. Test all sections
3. Verify API responses
4. Check cascading dropdowns
5. Test error handling
6. Deploy to production
