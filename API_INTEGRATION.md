# My Account Page - API Integration Documentation

## Overview
This document describes the integration of multiple matrimonial profile APIs into the My Account page of the Hastmelap.com matrimonial application.

## Files Modified/Created

### 1. **New Files Created**

#### `/lib/matrimonialApi.ts`
Central API service file containing all API calls for the matrimonial platform.

**Modules:**
- `addressApi` - Address management
- `locationApi` - Country, State, City dropdowns
- `astronomicApi` - Astrological information
- `attitudeBehaviorApi` - Personality traits
- `careerApi` - Career/Job information
- `educationApi` - Education information

#### `/components/account-sections.tsx`
React components for different account profile sections:
- `AddressSection` - Address with linked country/state/city dropdowns
- `AstronomicSection` - Sun sign, moon sign, birth details
- `AttitudeBehaviorSection` - Affection, humor, political views, religious service
- `CareerSection` - Multiple career entries (add/delete)
- `EducationSection` - Multiple education entries (add/delete)

### 2. **Modified Files**

#### `/app/my-account/page.tsx`
Updated to import and use the new account sections components.

## API Endpoints Integration

### Address APIs

#### Get Present Address
```
GET https://matrimonial.aaravega.in/api/member/present/address
Response: { data: { country, state, city, postal_code }, result: true }
```

#### Update Address
```
POST https://matrimonial.aaravega.in/api/member/address/update
Body: { address_type, country_id, state_id, city_id, postal_code }
```

### Location APIs

#### Get Countries
```
GET https://matrimonial.aaravega.in/api/countries
Response: { data: [ { id, name }, ... ] }
```

#### Get States by Country
```
GET https://matrimonial.aaravega.in/api/member/states/{countryId}
Response: { data: [ { id, name }, ... ] }
```

#### Get Cities by State
```
GET https://matrimonial.aaravega.in/api/member/cities/{stateId}
Response: { data: [ { id, name }, ... ] }
```

### Astronomic APIs

#### Get Astronomic Info
```
GET https://matrimonial.aaravega.in/api/member/astronomic
Response: { data: { sun_sign, moon_sign, time_of_birth, city_of_birth }, result: true }
```

#### Update Astronomic Info
```
POST https://matrimonial.aaravega.in/api/member/astronomic/update
Body: { sun_sign, moon_sign, time_of_birth, city_of_birth }
```

### Attitude & Behavior APIs

#### Get Attitude & Behavior
```
GET https://matrimonial.aaravega.in/api/member/attitude-behavior
Response: { data: { affection, humor, political_views, religious_service }, result: true }
```

#### Update Attitude & Behavior
```
POST https://matrimonial.aaravega.in/api/member/attitude-behavior/update
Body: { affection, humor, political_views, religious_service }
```

### Career APIs

#### Get All Careers
```
GET https://matrimonial.aaravega.in/api/member/career
Response: { data: [ { id, designation, company, start, end, present }, ... ], result: true }
```

#### Create Career
```
POST https://matrimonial.aaravega.in/api/member/career
Body: { designation, company, start, end, present }
```

#### Update Career
```
PUT https://matrimonial.aaravega.in/api/member/career/{id}
Body: { designation, company, start, end, present }
```

#### Delete Career
```
DELETE https://matrimonial.aaravega.in/api/member/career/{id}
```

### Education APIs

#### Get All Education
```
GET https://matrimonial.aaravega.in/api/member/education
Response: { data: [ { id, degree, institution, education_start, education_end }, ... ], result: true }
```

#### Create Education
```
POST https://matrimonial.aaravega.in/api/member/education
Body: { degree, institution, education_start, education_end }
```

#### Update Education
```
PUT https://matrimonial.aaravega.in/api/member/education/{id}
Body: { degree, institution, education_start, education_end }
```

#### Delete Education
```
DELETE https://matrimonial.aaravega.in/api/member/education/{id}
```

## Features

### 1. Address Section
- **Display**: Shows current address with country, state, city, postal code
- **Edit Mode**: Dropdown selections for country, state, city (linked)
  - Country dropdown loads all countries
  - State dropdown loads states based on selected country
  - City dropdown loads cities based on selected state
  - Postal code text input
- **Save**: Updates address via API

### 2. Astronomic Section
- **Display**: Shows sun sign, moon sign, birth time, birth city
- **Edit Mode**: Text inputs for all fields
- **Save**: Updates astrological information

### 3. Attitude & Behavior Section
- **Display**: Shows affection level, humor, political views, religious service
- **Edit Mode**: Select dropdowns with predefined options
  - Affection: Very Affectionate, Affectionate, Moderate, Reserved
  - Humor: Good Sense of Humor, Average, No Humor
  - Political Views: Liberal, Moderate, Conservative, No Interest
  - Religious Service: Regular, Occasional, Never
- **Save**: Updates personality information

### 4. Career Section
- **Display**: List of all career entries with designation, company, years
- **Add Career**: Form to add new career with:
  - Designation (text)
  - Company (text)
  - Start year (number)
  - End year (number)
  - "Currently working here" checkbox (disables end year when checked)
- **Delete Career**: Remove career entries
- **Features**: Multiple careers can be managed

### 5. Education Section
- **Display**: List of all education entries with degree, institution, years
- **Add Education**: Form to add new education with:
  - Degree (text)
  - Institution (text)
  - Start year (number)
  - End year (number)
- **Delete Education**: Remove education entries
- **Features**: Multiple educations can be managed

## Component Architecture

### AddressSection Component
```tsx
- State: addressData, countries, states, cities, selectedCountryId, selectedStateId
- Effects: Fetch present address, countries on mount
- Effects: Fetch states when country changes
- Effects: Fetch cities when state changes
- Methods: handleSaveAddress()
- UI: Cards with edit/view modes, cascading dropdowns
```

### AstronomicSection Component
```tsx
- State: astronomicData, isEditing, loading
- Effects: Fetch astronomic info on mount
- Methods: handleSave()
- UI: Display/edit mode cards with text inputs
```

### AttitudeBehaviorSection Component
```tsx
- State: behaviorData, isEditing, loading
- Effects: Fetch behavior data on mount
- Methods: handleSave()
- UI: Display/edit mode with select dropdowns
```

### CareerSection Component
```tsx
- State: careers, isAdding, formData, loading
- Effects: Fetch careers on mount
- Methods: handleAddCareer(), handleDeleteCareer(), fetchCareers()
- UI: Card list view with add/delete functionality
```

### EducationSection Component
```tsx
- State: educations, isAdding, formData, loading
- Effects: Fetch educations on mount
- Methods: handleAddEducation(), handleDeleteEducation(), fetchEducations()
- UI: Card list view with add/delete functionality
```

## UI/UX Features

1. **Loading States**: All sections show loading indicators while fetching data
2. **Edit/View Modes**: Sections toggle between read-only and edit modes
3. **Cascading Dropdowns**: Country → State → City dependencies
4. **Toast Notifications**: Success/error messages for all operations
5. **Responsive Design**: Mobile-friendly layout with proper spacing
6. **Icons**: Emoji icons in section titles (🏠, ⭐, 💭, 💼, 📚)
7. **Form Validation**: Disable save button when required fields are empty
8. **Multiple Entries**: Career and Education sections support multiple entries

## How to Use

1. **Navigate to My Account**: Go to `/my-account` in the application
2. **Select "Preferences" Tab**: Click on the "Preferences" tab in the main tabs
3. **Edit Information**: Click "Edit" button on any section to modify information
4. **Cascading Dropdowns**: For address, first select country, then state, then city
5. **Add Multiple Items**: Use "Add Career" or "Add Education" buttons
6. **Save Changes**: Click "Save" button in each section to persist changes
7. **View Data**: Non-edit mode displays all saved information in card format

## Error Handling

- API errors are caught and displayed via toast notifications
- Network errors show user-friendly messages
- Validation errors prevent invalid data submission
- Empty states show helpful messages when no data exists

## Dependencies

- `axios` - HTTP client for API calls
- React hooks: `useState`, `useEffect`
- UI Components from `/components/ui/*`
- Custom hook: `useToast`
- Icons from `lucide-react`

## Future Enhancements

1. Add edit functionality for career and education entries
2. Add image upload for profile photo
3. Add file upload for documents/certificates
4. Add date picker component for better UX
5. Add validation for form fields
6. Add pagination for large lists
7. Add search/filter functionality
8. Add profile completeness indicator
9. Add field-level help text/tooltips
10. Add undo/revert functionality

## Notes

- All API calls include authentication via Bearer token from localStorage
- API responses are flexible and handle multiple response formats
- Components are reusable and can be integrated elsewhere
- Toast notifications provide real-time feedback
- All sections use the same styling pattern for consistency
