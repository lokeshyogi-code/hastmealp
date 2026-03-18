import axios from 'axios'

const API_BASE_URL = '/api/proxy'

const getAuthHeaders = () => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  }
}

// 🏠 ADDRESS APIs
export const addressApi = {
  getPresentAddress: async () => {
    const response = await axios.get(`${API_BASE_URL}/member/present/address`, {
      headers: getAuthHeaders(),
    })
    return response.data
  },

  updateAddress: async (data: any) => {
    const response = await axios.post(`${API_BASE_URL}/member/address/update`, data, {
      headers: getAuthHeaders(),
    })
    return response.data
  },
}

// 🌍 COUNTRY/STATE/CITY APIs (public endpoints so register/address work without login)
export const locationApi = {
  getCountries: async () => {
    const response = await axios.get(`${API_BASE_URL}/countries`, {
      headers: getAuthHeaders(),
    })
    return response.data
  },

  getStates: async (countryId: number | string) => {
    const response = await axios.get(`${API_BASE_URL}/states/${countryId}`, {
      headers: getAuthHeaders(),
    })
    return response.data
  },

  getCities: async (stateId: number | string) => {
    const response = await axios.get(`${API_BASE_URL}/cities/${stateId}`, {
      headers: getAuthHeaders(),
    })
    return response.data
  },
}

// ⭐ ASTRONOMIC APIs
export const astronomicApi = {
  getAstronomicInfo: async () => {
    const response = await axios.get(`${API_BASE_URL}/member/astronomic`, {
      headers: getAuthHeaders(),
    })
    return response.data
  },

  updateAstronomicInfo: async (data: {
    moon_sign?: string
    time_of_birth?: string
    country_of_birth_id?: string
    state_of_birth_id?: string
    city_of_birth_id?: string
  }) => {
    const response = await axios.post(`${API_BASE_URL}/member/astronomic/update`, data, {
      headers: getAuthHeaders(),
    })
    return response.data
  },
}

// 💭 ATTITUDE-BEHAVIOR APIs
export const attitudeBehaviorApi = {
  getAttitudeBehavior: async () => {
    const response = await axios.get(`${API_BASE_URL}/member/attitude-behavior`, {
      headers: getAuthHeaders(),
    })
    return response.data
  },

  updateAttitudeBehavior: async (data: {
    affection?: string
    humor?: string
    religious_service?: string
    political_views?: string
  }) => {
    const response = await axios.post(`${API_BASE_URL}/member/attitude-behavior/update`, data, {
      headers: getAuthHeaders(),
    })
    return response.data
  },
}

// 💼 CAREER APIs
export const careerApi = {
  getCareer: async () => {
    const response = await axios.get(`${API_BASE_URL}/member/career`, {
      headers: getAuthHeaders(),
    })
    return response.data
  },

  createCareer: async (data: any) => {
    const response = await axios.post(`${API_BASE_URL}/member/career`, data, {
      headers: getAuthHeaders(),
    })
    return response.data
  },

  updateCareer: async (id: number, data: any) => {
    const response = await axios.put(`${API_BASE_URL}/member/career/${id}`, data, {
      headers: getAuthHeaders(),
    })
    return response.data
  },

  deleteCareer: async (id: number) => {
    const response = await axios.delete(`${API_BASE_URL}/member/career/${id}`, {
      headers: getAuthHeaders(),
    })
    return response.data
  },
}

// 📚 EDUCATION APIs
export const educationApi = {
  getEducation: async () => {
    const response = await axios.get(`${API_BASE_URL}/member/education`, {
      headers: getAuthHeaders(),
    })
    return response.data
  },

  createEducation: async (data: any) => {
    const response = await axios.post(`${API_BASE_URL}/member/education`, data, {
      headers: getAuthHeaders(),
    })
    return response.data
  },

  updateEducation: async (id: number, data: any) => {
    const response = await axios.put(`${API_BASE_URL}/member/education/${id}`, data, {
      headers: getAuthHeaders(),
    })
    return response.data
  },

  deleteEducation: async (id: number) => {
    const response = await axios.delete(`${API_BASE_URL}/member/education/${id}`, {
      headers: getAuthHeaders(),
    })
    return response.data
  },
}

// Normalize lookup response: backend returns { data: [{ id, name }], result: true }
const normalizeLookupList = (body: any): { id: number; name: string }[] => {
  const list = body?.result && Array.isArray(body?.data) ? body.data : []
  return list
    .map((item: any) => ({
      id: Number(item?.id ?? 0),
      name: String(item?.name ?? item?.label ?? '').trim(),
    }))
    .filter((x: { id: number; name: string }) => x.id && x.name)
}

// 🕉️ SPIRITUAL BACKGROUND APIs
export const spiritualBackgroundApi = {
  // Public API: /api/religions — same list for all religion dropdowns
  getReligions: async (): Promise<{ id: number; name: string }[]> => {
    const response = await axios.get(`${API_BASE_URL}/religions`)
    return normalizeLookupList(response.data)
  },

  getSpritualBackground: async () => {
    const response = await axios.get(`${API_BASE_URL}/member/spiritual-background`, {
      headers: getAuthHeaders(),
    })
    return response.data
  },

  updateSpiritualBackground: async (data: any) => {
    const response = await axios.post(`${API_BASE_URL}/member/spiritual-background/update`, data, {
      headers: getAuthHeaders(),
    })
    return response.data
  },

  // Public API: /api/castes/{religionId} — castes per religion (Hindu, Muslim, etc.)
  getCastes: async (religionId: number | string): Promise<{ id: number; name: string }[]> => {
    const response = await axios.get(`${API_BASE_URL}/castes/${religionId}`)
    return normalizeLookupList(response.data)
  },

  // Public API: /api/sub-castes/{casteId} — sub-castes per caste
  getSubCastes: async (casteId: number | string): Promise<{ id: number; name: string }[]> => {
    const response = await axios.get(`${API_BASE_URL}/sub-castes/${casteId}`)
    return normalizeLookupList(response.data)
  },

  // Public API: /api/genders — Male, Female, Other
  getGenders: async (): Promise<{ id: number; name: string }[]> => {
    const response = await axios.get(`${API_BASE_URL}/genders`)
    return normalizeLookupList(response.data)
  },

  // Public API: /api/marital-statuses — Never Married, Married, Divorced, etc.
  getMaritalStatuses: async (): Promise<{ id: number; name: string }[]> => {
    const response = await axios.get(`${API_BASE_URL}/marital-statuses`)
    return normalizeLookupList(response.data)
  },

  // Public API: /api/on-behalf — Self, Son, Father, Mother, Daughter, Sister, Brother
  getOnBehalf: async (): Promise<{ id: number; name: string }[]> => {
    const response = await axios.get(`${API_BASE_URL}/on-behalf`)
    const body = response.data
    const raw = (body?.result && Array.isArray(body?.data) ? body.data : Array.isArray(body?.data) ? body.data : Array.isArray(body) ? body : []) as any[]
    return raw
      .map((item: any, index: number) => {
        if (item == null) return null
        const name = String(item?.name ?? item?.label ?? item?.title ?? (typeof item === 'string' ? item : '')).trim()
        if (!name) return null
        const id = Number(item?.id ?? item?.value ?? index + 1)
        return { id: id || index + 1, name }
      })
      .filter((x): x is { id: number; name: string } => x != null && x.name.length > 0)
  },

  // Public API: /api/height-options — data: [{ id, value, display_text: "4'0\"", ... }]
  getHeightOptions: async (): Promise<{ id: number; name: string }[]> => {
    const response = await axios.get(`${API_BASE_URL}/height-options`)
    const body = response.data
    const list = (body?.result && Array.isArray(body?.data) ? body.data : body?.data ?? body?.height_options ?? []) as any[]
    return list
      .map((item: any, index: number) => {
        if (typeof item === 'string') return { id: index + 1, name: item }
        const id = Number(item?.id ?? item?.value ?? index + 1)
        const name = String(item?.display_text ?? item?.name ?? item?.label ?? item ?? '').trim()
        return { id, name }
      })
      .filter((x: { id: number; name: string }) => x.name)
  },

  // Public API: /api/weight-options — data: [{ id, value, display_text: "35 kg", ... }]
  getWeightOptions: async (): Promise<{ id: number; name: string }[]> => {
    const response = await axios.get(`${API_BASE_URL}/weight-options`)
    const body = response.data
    const list = (body?.result && Array.isArray(body?.data) ? body.data : body?.data ?? body?.weight_options ?? []) as any[]
    return list
      .map((item: any, index: number) => {
        if (typeof item === 'string') return { id: index + 1, name: item }
        const id = Number(item?.id ?? item?.value ?? index + 1)
        const name = String(item?.display_text ?? item?.name ?? item?.label ?? item ?? '').trim()
        return { id, name }
      })
      .filter((x: { id: number; name: string }) => x.name)
  },

  // Public API: /api/hobby-options — 50 common hobbies (response: { data: [...] } or { hobby_options: [...] })
  getHobbyOptions: async (): Promise<string[]> => {
    try {
      const response = await axios.get(`${API_BASE_URL}/hobby-options`)
      const body = response.data
      const raw =
        Array.isArray(body)
          ? body
          : (body?.result && Array.isArray(body?.data) ? body.data : null) ??
            (Array.isArray(body?.data) ? body.data : null) ??
            (Array.isArray(body?.hobby_options) ? body.hobby_options : null) ??
            (Array.isArray(body?.hobbies) ? body.hobbies : [])
      const list = (raw || []) as any[]
      return list
        .map((item: any) => (typeof item === 'string' ? item : String(item?.name ?? item?.hobby ?? item?.label ?? item?.title ?? item ?? '').trim()))
        .filter(Boolean)
    } catch {
      return []
    }
  },

  getGotras: async (casteId: number | string) => {
    const response = await axios.get(`${API_BASE_URL}/member/gotra/${casteId}`, {
      headers: getAuthHeaders(),
    })
    return response.data
  },

  getNadis: async (casteId: number | string) => {
    const response = await axios.get(`${API_BASE_URL}/member/nadi/${casteId}`, {
      headers: getAuthHeaders(),
    })
    return response.data
  },
}
