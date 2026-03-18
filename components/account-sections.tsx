"use client"

import React, { useCallback, useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import { Loader2, Plus, Edit3, Trash2, Check, X } from 'lucide-react'
import { addressApi, locationApi, astronomicApi, attitudeBehaviorApi, careerApi, educationApi, spiritualBackgroundApi } from '@/lib/matrimonialApi'
import { INDIA_TALUKAS_BY_DISTRICT } from '@/data/india-districts-talukas'

const SELECT_EMPTY_VALUE = "__none__" // Radix Select doesn't allow value=""

const MOON_SIGNS = [
  "Aries",
  "Taurus",
  "Gemini",
  "Cancer",
  "Leo",
  "Virgo",
  "Libra",
  "Scorpio",
  "Sagittarius",
  "Capricorn",
  "Aquarius",
  "Pisces",
  "Other",
]

const ALL_TALUKAS = Array.from(
  new Set(
    Object.values(INDIA_TALUKAS_BY_DISTRICT)
      .flat()
      .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
  )
)


// 🏠 ADDRESS SECTION
export function AddressSection() {
  const { toast } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [countries, setCountries] = useState<any[]>([])
  const [states, setStates] = useState<any[]>([])
  const [cities, setCities] = useState<any[]>([])

  const [addressData, setAddressData] = useState({
    country_id: '',
    state_id: '',
    city_id: '',
    country_name: '',
    state_name: '',
    city_name: '',
    postal_code: '',
    address_type: 'present',
  })

  const [selectedCountryId, setSelectedCountryId] = useState('')
  const [selectedStateId, setSelectedStateId] = useState('')

  const normalizeId = useCallback((value: any): string => {
    if (value === null || value === undefined || value === '') return ''
    if (typeof value === 'object') {
      const candidate = value.id ?? value.value
      return candidate !== undefined && candidate !== null ? String(candidate) : ''
    }
    const text = String(value).trim()
    return /^\d+$/.test(text) ? text : ''
  }, [])

  const normalizeName = useCallback((value: any): string => {
    if (typeof value === 'string') {
      const text = value.trim()
      return /^\d+$/.test(text) ? '' : text
    }
    if (value && typeof value === 'object' && typeof value.name === 'string') {
      const text = value.name.trim()
      return /^\d+$/.test(text) ? '' : text
    }
    return ''
  }, [])

  const applyAddressResponse = useCallback((payload: any) => {
    if (!payload) return

    const countryId = normalizeId(payload.country_id ?? payload.country)
    const stateId = normalizeId(payload.state_id ?? payload.state)
    const cityId = normalizeId(payload.city_id ?? payload.city)

    const countryName =
      normalizeName(payload.country_name) ||
      normalizeName(payload.country_text) ||
      normalizeName(payload.country)
    const stateName =
      normalizeName(payload.state_name) ||
      normalizeName(payload.state_text) ||
      normalizeName(payload.state)
    const cityName =
      normalizeName(payload.city_name) ||
      normalizeName(payload.city_text) ||
      normalizeName(payload.city)

    setAddressData((prev) => ({
      ...prev,
      country_id: countryId,
      state_id: stateId,
      city_id: cityId,
      country_name: countryName,
      state_name: stateName,
      city_name: cityName,
      postal_code: payload.postal_code ? String(payload.postal_code) : '',
    }))

    setSelectedCountryId(countryId)
    setSelectedStateId(stateId)
  }, [normalizeId, normalizeName])

  const loadPresentAddress = useCallback(async () => {
    setLoading(true)
    try {
      const response = await addressApi.getPresentAddress()
      const payload = response?.data ?? response
      applyAddressResponse(payload)
    } catch (error) {
      console.error('Error fetching address:', error)
    } finally {
      setLoading(false)
    }
  }, [applyAddressResponse])

  useEffect(() => {
    loadPresentAddress()
  }, [loadPresentAddress])

  // Fetch countries
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await locationApi.getCountries()
        if (response.data && Array.isArray(response.data)) {
          setCountries(response.data)
        } else if (Array.isArray(response)) {
          setCountries(response)
        }
      } catch (error) {
        console.error('Error fetching countries:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchCountries()
  }, [])

  // Fetch states when country changes
  useEffect(() => {
    const fetchStates = async () => {
      if (!selectedCountryId) {
        setStates([])
        setCities([])
        return
      }

      try {
        const response = await locationApi.getStates(selectedCountryId)
        if (response.data && Array.isArray(response.data)) {
          setStates(response.data)
        } else if (Array.isArray(response)) {
          setStates(response)
        }
        setCities([])
      } catch (error) {
        console.error('Error fetching states:', error)
      }
    }

    fetchStates()
  }, [selectedCountryId])

  // Fetch cities when state changes
  useEffect(() => {
    const fetchCities = async () => {
      if (!selectedStateId) {
        setCities([])
        return
      }

      try {
        const response = await locationApi.getCities(selectedStateId)
        if (response.data && Array.isArray(response.data)) {
          setCities(response.data)
        } else if (Array.isArray(response)) {
          setCities(response)
        }
      } catch (error) {
        console.error('Error fetching cities:', error)
      }
    }

    fetchCities()
  }, [selectedStateId])

  const getCountryName = () =>
    addressData.country_name ||
    countries.find((c: any) => String(c.id) === String(addressData.country_id))?.name ||
    '-'

  const getStateName = () =>
    addressData.state_name ||
    states.find((s: any) => String(s.id) === String(addressData.state_id))?.name ||
    '-'

  const getCityName = () =>
    addressData.city_name ||
    cities.find((c: any) => String(c.id) === String(addressData.city_id))?.name ||
    '-'

  const handleSaveAddress = async () => {
    const countryId = selectedCountryId || addressData.country_id
    const stateId = selectedStateId || addressData.state_id
    const cityId = addressData.city_id

    const selectedCountry = countries.find((country: any) => String(country.id) === String(countryId))
    const selectedState = states.find((state: any) => String(state.id) === String(stateId))
    const selectedCity = cities.find((city: any) => String(city.id) === String(cityId))

    const payload = {
      address_type: addressData.address_type,
      country_id: countryId,
      state_id: stateId,
      city_id: cityId,
      postal_code: addressData.postal_code,
      country: selectedCountry?.name || addressData.country_name || '',
      state: selectedState?.name || addressData.state_name || '',
      city: selectedCity?.name || addressData.city_name || '',
    }

    try {
      setLoading(true)
      const response = await addressApi.updateAddress(payload)
      const updateSuccess =
        typeof response?.result === 'boolean'
          ? response.result
          : typeof response?.status === 'boolean'
            ? response.status
            : true

      if (!updateSuccess) {
        throw new Error(response?.message || 'Address update failed')
      }

      await loadPresentAddress()

      toast({
        title: 'Success',
        description: 'Address updated successfully',
      })
      setIsEditing(false)
    } catch (error: any) {
      const apiErrorMessage =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to update address'
      toast({
        title: 'Error',
        description: apiErrorMessage,
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="w-4 h-4 animate-spin mr-2" />
          Loading...
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>🏠 Present Address</CardTitle>
            <CardDescription>Manage your address information</CardDescription>
          </div>
          {!isEditing && (
            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
              <Edit3 className="w-4 h-4 mr-2" />
              Edit
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isEditing ? (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Country</p>
              <p className="font-semibold">{getCountryName()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">State</p>
              <p className="font-semibold">{getStateName()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">City</p>
              <p className="font-semibold">{getCityName()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Postal Code</p>
              <p className="font-semibold">{addressData.postal_code || '-'}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <Label>Country</Label>
              <Select
                value={selectedCountryId || addressData.country_id}
                onValueChange={(value) => {
                  setSelectedCountryId(value)
                  setAddressData((prev) => ({
                    ...prev,
                    country_id: value,
                    state_id: '',
                    city_id: '',
                    country_name: '',
                    state_name: '',
                    city_name: '',
                  }))
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((country: any) => (
                    <SelectItem key={country.id} value={String(country.id)}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>State</Label>
              <Select
                value={selectedStateId || addressData.state_id}
                onValueChange={(value) => {
                  setSelectedStateId(value)
                  setAddressData((prev) => ({
                    ...prev,
                    state_id: value,
                    city_id: '',
                    state_name: '',
                    city_name: '',
                  }))
                }}
                disabled={!selectedCountryId && !addressData.country_id}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  {states.map((state: any) => (
                    <SelectItem key={state.id} value={String(state.id)}>
                      {state.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>City</Label>
              <Select
                value={addressData.city_id}
                onValueChange={(value) =>
                  setAddressData({ ...addressData, city_id: value, city_name: '' })
                }
                disabled={!selectedStateId && !addressData.state_id}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select city" />
                </SelectTrigger>
                <SelectContent>
                  {cities.map((city: any) => (
                    <SelectItem key={city.id} value={String(city.id)}>
                      {city.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Postal Code</Label>
              <Input
                value={addressData.postal_code}
                onChange={(e) => setAddressData({ ...addressData, postal_code: e.target.value })}
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button onClick={handleSaveAddress} disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
                Save Address
              </Button>
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}


// ⭐ ASTRONOMIC SECTION
export function AstronomicSection() {
  const { toast } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [birthCountries, setBirthCountries] = useState<any[]>([])
  const [birthStates, setBirthStates] = useState<any[]>([])
  const [birthCities, setBirthCities] = useState<any[]>([])
  const [astronomicData, setAstronomicData] = useState({
    moon_sign: '',
    time_of_birth: '',
    country_of_birth_id: '',
    state_of_birth_id: '',
    city_of_birth_id: '',
    country_of_birth_name: '',
    state_of_birth_name: '',
    city_of_birth_name: '',
    country_of_birth: '',
    state_of_birth: '',
    city_of_birth: '',
  })

  const normalizeId = useCallback((value: any): string => {
    if (value === null || value === undefined || value === '') return ''
    if (typeof value === 'object') {
      const candidate = value.id ?? value.value
      return candidate !== undefined && candidate !== null ? String(candidate) : ''
    }
    const text = String(value).trim()
    return /^\d+$/.test(text) ? text : ''
  }, [])

  const normalizeName = useCallback((value: any): string => {
    if (typeof value === 'string') {
      const text = value.trim()
      return /^\d+$/.test(text) ? '' : text
    }
    if (value && typeof value === 'object' && typeof value.name === 'string') {
      const text = value.name.trim()
      return /^\d+$/.test(text) ? '' : text
    }
    return ''
  }, [])

  const extractList = useCallback((response: any): any[] => {
    const candidates = [response?.data?.data, response?.data, response]

    for (const candidate of candidates) {
      if (Array.isArray(candidate)) return candidate
      if (candidate && typeof candidate === 'object') {
        if (Array.isArray((candidate as any).data)) return (candidate as any).data
        if (Array.isArray((candidate as any).list)) return (candidate as any).list
        if (Array.isArray((candidate as any).results)) return (candidate as any).results
      }
    }

    return []
  }, [])

  const extractPayload = useCallback((response: any) => {
    // API may return flat { moon_sign, time_of_birth, ... } or wrapped { result: true, data: { ... } }
    const candidates = [response?.data?.data, response?.data, response]

    for (const candidate of candidates) {
      if (!candidate) continue
      if (Array.isArray(candidate)) {
        const first = candidate[0]
        if (first && typeof first === 'object') return first
        continue
      }
      if (typeof candidate === 'object' && !Array.isArray(candidate)) return candidate
    }

    return null
  }, [])

  const loadAstronomicInfo = useCallback(async () => {
    setLoading(true)
    try {
      const response = await astronomicApi.getAstronomicInfo()
      const extractedPayload = extractPayload(response)
      const payload =
        (extractedPayload?.astronomic_info && typeof extractedPayload.astronomic_info === 'object'
          ? extractedPayload.astronomic_info
          : null) ||
        (extractedPayload?.astronomic && typeof extractedPayload.astronomic === 'object'
          ? extractedPayload.astronomic
          : null) ||
        extractedPayload

      if (payload) {
        const countryId = normalizeId(
          payload.country_of_birth_id ??
          payload.birth_country_id ??
          payload.country_of_birth ??
          payload.birth_country ??
          payload.country_id ??
          payload.country
        )
        const stateId = normalizeId(
          payload.state_of_birth_id ??
          payload.birth_state_id ??
          payload.state_of_birth ??
          payload.birth_state ??
          payload.state_id ??
          payload.state
        )
        const cityId = normalizeId(
          payload.city_of_birth_id ??
          payload.birth_city_id ??
          payload.city_of_birth ??
          payload.birth_city ??
          payload.city_id ??
          payload.city
        )

        const countryName =
          normalizeName(payload.country_of_birth_name) ||
          normalizeName(payload.country_of_birth_text) ||
          normalizeName(payload.birth_country_name) ||
          normalizeName(payload.birth_country_text) ||
          normalizeName(payload.birth_country) ||
          normalizeName(payload.country_of_birth) ||
          normalizeName(payload.country_name) ||
          normalizeName(payload.country_text) ||
          normalizeName(payload.country)
        const stateName =
          normalizeName(payload.state_of_birth_name) ||
          normalizeName(payload.state_of_birth_text) ||
          normalizeName(payload.birth_state_name) ||
          normalizeName(payload.birth_state_text) ||
          normalizeName(payload.birth_state) ||
          normalizeName(payload.state_of_birth) ||
          normalizeName(payload.state_name) ||
          normalizeName(payload.state_text) ||
          normalizeName(payload.state)
        const cityName =
          normalizeName(payload.city_of_birth_name) ||
          normalizeName(payload.city_of_birth_text) ||
          normalizeName(payload.birth_city_name) ||
          normalizeName(payload.birth_city_text) ||
          normalizeName(payload.city_of_birth) ||
          normalizeName(payload.city_name) ||
          normalizeName(payload.city_text) ||
          normalizeName(payload.city) ||
          normalizeName(payload.birth_city)

        setAstronomicData((prev) => ({
          ...prev,
          moon_sign: payload.moon_sign ?? payload.moon ?? '',
          time_of_birth: (payload.time_of_birth ?? payload.birth_time ?? '').toString().trim(),
          country_of_birth_id: countryId,
          state_of_birth_id: stateId,
          city_of_birth_id: cityId,
          country_of_birth_name: countryName,
          state_of_birth_name: stateName,
          city_of_birth_name: cityName,
          country_of_birth: countryName,
          state_of_birth: stateName,
          city_of_birth: cityName || '',
        }))
      }
    } catch (error) {
      console.error('Error fetching astronomic info:', error)
    } finally {
      setLoading(false)
    }
  }, [extractPayload, normalizeId, normalizeName])

  useEffect(() => {
    loadAstronomicInfo()
  }, [loadAstronomicInfo])

  // When we have names but no IDs (API returns names only), resolve IDs from loaded lists so edit form shows correct selection
  useEffect(() => {
    if (!astronomicData.country_of_birth_name && !astronomicData.state_of_birth_name && !astronomicData.city_of_birth_name) return
    setAstronomicData((prev) => {
      let next = { ...prev }
      if (prev.country_of_birth_name && !prev.country_of_birth_id && birthCountries.length > 0) {
        const match = birthCountries.find(
          (c: any) => String((c.name || '').trim()).toLowerCase() === String(prev.country_of_birth_name || '').trim().toLowerCase()
        )
        if (match) next = { ...next, country_of_birth_id: String(match.id) }
      }
      if (prev.state_of_birth_name && !prev.state_of_birth_id && birthStates.length > 0) {
        const match = birthStates.find(
          (s: any) => String((s.name || '').trim()).toLowerCase() === String(prev.state_of_birth_name || '').trim().toLowerCase()
        )
        if (match) next = { ...next, state_of_birth_id: String(match.id) }
      }
      if (prev.city_of_birth_name && !prev.city_of_birth_id && birthCities.length > 0) {
        const match = birthCities.find(
          (c: any) => String((c.name || '').trim()).toLowerCase() === String(prev.city_of_birth_name || '').trim().toLowerCase()
        )
        if (match) next = { ...next, city_of_birth_id: String(match.id) }
      }
      return next
    })
  }, [astronomicData.country_of_birth_name, astronomicData.state_of_birth_name, astronomicData.city_of_birth_name, birthCountries.length, birthStates.length, birthCities.length])

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await locationApi.getCountries()
        setBirthCountries(extractList(response))
      } catch (error) {
        console.error('Error fetching birth countries:', error)
      }
    }

    fetchCountries()
  }, [extractList])

  useEffect(() => {
    const fetchStates = async () => {
      if (!astronomicData.country_of_birth_id) {
        setBirthStates([])
        setBirthCities([])
        return
      }

      try {
        const response = await locationApi.getStates(astronomicData.country_of_birth_id)
        setBirthStates(extractList(response))
      } catch (error) {
        console.error('Error fetching birth states:', error)
      }
    }

    fetchStates()
  }, [astronomicData.country_of_birth_id, extractList])

  useEffect(() => {
    const fetchCities = async () => {
      if (!astronomicData.state_of_birth_id) {
        setBirthCities([])
        return
      }

      try {
        const response = await locationApi.getCities(astronomicData.state_of_birth_id)
        setBirthCities(extractList(response))
      } catch (error) {
        console.error('Error fetching birth cities:', error)
      }
    }

    fetchCities()
  }, [astronomicData.state_of_birth_id, extractList])

  const getBirthCountryName = () =>
    astronomicData.country_of_birth_name ||
    astronomicData.country_of_birth ||
    birthCountries.find((c: any) => String(c.id) === String(astronomicData.country_of_birth_id))?.name ||
    astronomicData.country_of_birth_id ||
    '-'

  const getBirthStateName = () =>
    astronomicData.state_of_birth_name ||
    astronomicData.state_of_birth ||
    birthStates.find((s: any) => String(s.id) === String(astronomicData.state_of_birth_id))?.name ||
    astronomicData.state_of_birth_id ||
    '-'

  const getBirthCityName = () =>
    astronomicData.city_of_birth_name ||
    astronomicData.city_of_birth ||
    birthCities.find((c: any) => String(c.id) === String(astronomicData.city_of_birth_id))?.name ||
    astronomicData.city_of_birth_id ||
    '-'

  const handleSave = async () => {
    try {
      setLoading(true)
      const selectedCountryName =
        birthCountries.find((country: any) => String(country.id) === String(astronomicData.country_of_birth_id))?.name ||
        astronomicData.country_of_birth_name ||
        astronomicData.country_of_birth ||
        ''
      const selectedStateName =
        birthStates.find((state: any) => String(state.id) === String(astronomicData.state_of_birth_id))?.name ||
        astronomicData.state_of_birth_name ||
        astronomicData.state_of_birth ||
        ''
      const selectedCityName =
        birthCities.find((city: any) => String(city.id) === String(astronomicData.city_of_birth_id))?.name ||
        astronomicData.city_of_birth_name ||
        astronomicData.city_of_birth ||
        ''
      const response = await astronomicApi.updateAstronomicInfo({
        moon_sign: astronomicData.moon_sign,
        time_of_birth: astronomicData.time_of_birth,
        country_of_birth_id: astronomicData.country_of_birth_id,
        state_of_birth_id: astronomicData.state_of_birth_id,
        city_of_birth_id: astronomicData.city_of_birth_id,
        country_of_birth: selectedCountryName,
        state_of_birth: selectedStateName,
        city_of_birth: selectedCityName,
        country: selectedCountryName,
        state: selectedStateName,
        city: selectedCityName,
        birth_country: selectedCountryName,
        birth_state: selectedStateName,
        birth_city: selectedCityName,
      } as any)
      const statusText = typeof response?.status === 'string' ? response.status.toLowerCase() : ''
      const messageText = typeof response?.message === 'string' ? response.message.toLowerCase() : ''
      const updateSuccess =
        response?.result !== false &&
        response?.status !== false &&
        statusText !== 'error' &&
        statusText !== 'failed' &&
        statusText !== 'fail' &&
        !messageText.includes('failed') &&
        !messageText.includes('error')

      if (!updateSuccess) {
        throw new Error(response?.message || 'Failed to update')
      }

      setAstronomicData((prev) => ({
        ...prev,
        country_of_birth_name: selectedCountryName,
        state_of_birth_name: selectedStateName,
        city_of_birth_name: selectedCityName,
        country_of_birth: selectedCountryName,
        state_of_birth: selectedStateName,
        city_of_birth: selectedCityName,
      }))
      await loadAstronomicInfo()
      toast({
        title: 'Success',
        description: 'Astronomic information updated successfully',
      })
      setIsEditing(false)
    } catch (error: any) {
      const validationErrors = error?.response?.data?.errors
      const validationMessage =
        validationErrors && typeof validationErrors === 'object'
          ? Object.values(validationErrors).flat().filter(Boolean).join(' | ')
          : ''
      const apiErrorMessage =
        validationMessage ||
        error?.response?.data?.message ||
        error?.message ||
        'Failed to update'
      toast({
        title: 'Error',
        description: apiErrorMessage,
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>⭐ Astronomic Information</CardTitle>
            <CardDescription>Moon sign & birth details</CardDescription>
          </div>
          {!isEditing && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                loadAstronomicInfo()
                setIsEditing(true)
              }}
            >
              <Edit3 className="w-4 h-4 mr-2" />
              Edit
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isEditing ? (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Moon Sign</p>
              <p className="font-semibold">{astronomicData.moon_sign || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Time of Birth</p>
              <p className="font-semibold">{astronomicData.time_of_birth || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Birth Country</p>
              <p className="font-semibold">{getBirthCountryName()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Birth State</p>
              <p className="font-semibold">{getBirthStateName()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Birth City</p>
              <p className="font-semibold">{getBirthCityName()}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <Label>Moon Sign</Label>
              <Select
                value={astronomicData.moon_sign}
                onValueChange={(value) => setAstronomicData({ ...astronomicData, moon_sign: value })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select moon sign" />
                </SelectTrigger>
                <SelectContent>
                  {MOON_SIGNS.map((sign) => (
                    <SelectItem key={sign} value={sign}>
                      {sign}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Time of Birth</Label>
              <Input
                type="text"
                placeholder="e.g. 10:30 AM or 22:30"
                value={astronomicData.time_of_birth}
                onChange={(e) => setAstronomicData({ ...astronomicData, time_of_birth: e.target.value.trim() })}
              />
            </div>
            <div>
              <Label>Birth Country</Label>
              <Select
                value={astronomicData.country_of_birth_id}
                onValueChange={(value) => {
                  const selectedCountryName =
                    birthCountries.find((country: any) => String(country.id) === String(value))?.name || ''
                  setAstronomicData({
                    ...astronomicData,
                    country_of_birth_id: value,
                    state_of_birth_id: '',
                    city_of_birth_id: '',
                    country_of_birth_name: '',
                    state_of_birth_name: '',
                    city_of_birth_name: '',
                    country_of_birth: selectedCountryName,
                    state_of_birth: '',
                    city_of_birth: '',
                  })
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent>
                  {birthCountries.map((country: any) => (
                    <SelectItem key={country.id} value={String(country.id)}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Birth State</Label>
              <Select
                value={astronomicData.state_of_birth_id}
                onValueChange={(value) => {
                  const selectedStateName =
                    birthStates.find((state: any) => String(state.id) === String(value))?.name || ''
                  setAstronomicData({
                    ...astronomicData,
                    state_of_birth_id: value,
                    city_of_birth_id: '',
                    state_of_birth_name: selectedStateName,
                    city_of_birth_name: '',
                    state_of_birth: selectedStateName,
                    city_of_birth: '',
                  })
                }}
                disabled={!astronomicData.country_of_birth_id}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  {birthStates.map((state: any) => (
                    <SelectItem key={state.id} value={String(state.id)}>
                      {state.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Birth City</Label>
              <Select
                value={astronomicData.city_of_birth_id}
                onValueChange={(value) => {
                  const selectedCityName =
                    birthCities.find((city: any) => String(city.id) === String(value))?.name || ''
                  setAstronomicData({
                    ...astronomicData,
                    city_of_birth_id: value,
                    city_of_birth_name: selectedCityName,
                    city_of_birth: selectedCityName,
                  })
                }}
                disabled={!astronomicData.state_of_birth_id}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select birth city" />
                </SelectTrigger>
                <SelectContent>
                  {birthCities.map((city: any) => (
                    <SelectItem key={String(city.id)} value={String(city.id)}>
                      {city.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 pt-4">
              <Button onClick={handleSave} disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
                Save
              </Button>
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// 💭 ATTITUDE-BEHAVIOR SECTION
export function AttitudeBehaviorSection() {
  const { toast } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [behaviorData, setBehaviorData] = useState({
    affection: '',
    humor: '',
    political_views: '',
    religious_service: '',
  })

  useEffect(() => {
    const fetchBehavior = async () => {
      try {
        const response = await attitudeBehaviorApi.getAttitudeBehavior()
        if (response.data) {
          setBehaviorData(response.data)
        }
      } catch (error) {
        console.error('Error fetching behavior:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchBehavior()
  }, [])

  const handleSave = async () => {
    try {
      setLoading(true)
      await attitudeBehaviorApi.updateAttitudeBehavior(behaviorData)
      toast({
        title: 'Success',
        description: 'Attitude & behavior updated successfully',
      })
      setIsEditing(false)
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>💭 Attitude & Behavior</CardTitle>
            <CardDescription>Your personality traits</CardDescription>
          </div>
          {!isEditing && (
            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
              <Edit3 className="w-4 h-4 mr-2" />
              Edit
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isEditing ? (
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600">Affection</p>
              <p className="font-semibold">{behaviorData.affection || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Humor</p>
              <p className="font-semibold">{behaviorData.humor || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Political Views</p>
              <p className="font-semibold">{behaviorData.political_views || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Religious Service</p>
              <p className="font-semibold">{behaviorData.religious_service || '-'}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <Label>Affection</Label>
              <Select value={behaviorData.affection} onValueChange={(value) => setBehaviorData({ ...behaviorData, affection: value })}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select affection level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="very affectionate">Very Affectionate</SelectItem>
                  <SelectItem value="affectionate">Affectionate</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="reserved">Reserved</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Humor</Label>
              <Select value={behaviorData.humor} onValueChange={(value) => setBehaviorData({ ...behaviorData, humor: value })}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select humor preference" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Good sense of humor">Good Sense of Humor</SelectItem>
                  <SelectItem value="average">Average</SelectItem>
                  <SelectItem value="no humor">No Humor</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Political Views</Label>
              <Select value={behaviorData.political_views} onValueChange={(value) => setBehaviorData({ ...behaviorData, political_views: value })}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select political views" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="liberal">Liberal</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="conservative">Conservative</SelectItem>
                  <SelectItem value="no interest">No Interest</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Religious Service</Label>
              <Select value={behaviorData.religious_service} onValueChange={(value) => setBehaviorData({ ...behaviorData, religious_service: value })}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select religious service" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="regular">Regular</SelectItem>
                  <SelectItem value="occasional">Occasional</SelectItem>
                  <SelectItem value="never">Never</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 pt-4">
              <Button onClick={handleSave} disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
                Save
              </Button>
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// 💼 CAREER SECTION
export function CareerSection() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [careers, setCareers] = useState<any[]>([])
  const [isAdding, setIsAdding] = useState(false)
  const [formData, setFormData] = useState({
    designation: '',
    company: '',
    start: new Date().getFullYear(),
    end: new Date().getFullYear(),
    present: false,
  })

  useEffect(() => {
    fetchCareers()
  }, [])

  const fetchCareers = async () => {
    try {
      const response = await careerApi.getCareer()
      if (response.data && Array.isArray(response.data)) {
        setCareers(response.data)
      }
    } catch (error) {
      console.error('Error fetching careers:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddCareer = async () => {
    try {
      setLoading(true)
      await careerApi.createCareer(formData)
      toast({
        title: 'Success',
        description: 'Career added successfully',
      })
      setFormData({
        designation: '',
        company: '',
        start: new Date().getFullYear(),
        end: new Date().getFullYear(),
        present: false,
      })
      setIsAdding(false)
      fetchCareers()
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to add career',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteCareer = async (id: number) => {
    try {
      await careerApi.deleteCareer(id)
      toast({
        title: 'Success',
        description: 'Career deleted successfully',
      })
      fetchCareers()
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete career',
        variant: 'destructive',
      })
    }
  }

  if (loading && !isAdding && careers.length === 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="w-4 h-4 animate-spin mr-2" />
          Loading...
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>💼 Career</CardTitle>
            <CardDescription>Manage your career information</CardDescription>
          </div>
          {!isAdding && (
            <Button variant="outline" size="sm" onClick={() => setIsAdding(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Career
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {careers.length === 0 && !isAdding ? (
          <p className="text-gray-600">No career information added yet</p>
        ) : (
          careers.map((career) => (
            <div key={career.id} className="p-4 border rounded-lg flex justify-between items-start">
              <div>
                <p className="font-semibold">{career.designation}</p>
                <p className="text-sm text-gray-600">{career.company}</p>
                <p className="text-xs text-gray-500">
                  {career.start} - {career.present ? 'Present' : career.end}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => handleDeleteCareer(career.id)}>
                <Trash2 className="w-4 h-4 text-red-500" />
              </Button>
            </div>
          ))
        )}

        {isAdding && (
          <div className="space-y-4 p-4 border rounded-lg bg-gray-50">
            <div>
              <Label>Designation</Label>
              <Input value={formData.designation} onChange={(e) => setFormData({ ...formData, designation: e.target.value })} />
            </div>
            <div>
              <Label>Company</Label>
              <Input value={formData.company} onChange={(e) => setFormData({ ...formData, company: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>Start Year</Label>
                <Input
                  type="number"
                  value={formData.start}
                  onChange={(e) => setFormData({ ...formData, start: parseInt(e.target.value) })}
                />
              </div>
              <div>
                <Label>End Year</Label>
                <Input
                  type="number"
                  value={formData.end}
                  onChange={(e) => setFormData({ ...formData, end: parseInt(e.target.value) })}
                  disabled={formData.present}
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="present"
                checked={formData.present}
                onChange={(e) => setFormData({ ...formData, present: e.target.checked })}
              />
              <Label htmlFor="present" className="mb-0">
                Currently working here
              </Label>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleAddCareer} disabled={loading || !formData.designation || !formData.company}>
                <Check className="w-4 h-4 mr-2" />
                Add Career
              </Button>
              <Button variant="outline" onClick={() => setIsAdding(false)}>
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// 📚 EDUCATION SECTION
export function EducationSection() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [educations, setEducations] = useState<any[]>([])
  const [isAdding, setIsAdding] = useState(false)
  const currentYear = new Date().getFullYear()
  const [formData, setFormData] = useState<{
    degree: string
    institution: string
    start: number
    end: number
    present: boolean
  }>({
    degree: '',
    institution: '',
    start: currentYear,
    end: currentYear,
    present: false,
  })

  const normalizeYear = (value: any): number | null => {
    if (value === null || value === undefined || value === '') return null
    const numeric = Number(value)
    return Number.isFinite(numeric) && numeric >= 1900 && numeric <= 2100 ? numeric : null
  }

  const yearForDisplay = (value: number | null | undefined) =>
    value != null && value !== '' && !Number.isNaN(Number(value)) ? String(Number(value)) : '-'

  useEffect(() => {
    fetchEducations()
  }, [])

  const fetchEducations = async () => {
    try {
      const response = await educationApi.getEducation()
      const rawList = response?.data ?? response
      const educationList = Array.isArray(rawList)
        ? rawList
        : Array.isArray((response as any)?.data?.data)
          ? (response as any).data.data
          : []

      const normalizedEducations = educationList.map((education: any) => {
        const startRaw = education?.start ?? education?.education_start
        const endRaw = education?.end ?? education?.education_end
        return {
          ...education,
          start: normalizeYear(startRaw),
          end: normalizeYear(endRaw),
          present: Boolean(education?.present ?? education?.is_present ?? false),
        }
      })

      setEducations(normalizedEducations)
    } catch (error) {
      console.error('Error fetching educations:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddEducation = async () => {
    try {
      setLoading(true)
      const startYear = Number(formData.start)
      const endYear = formData.present ? startYear : Number(formData.end)
      const payload = {
        degree: formData.degree.trim(),
        institution: formData.institution.trim(),
        education_start: Number.isFinite(startYear) ? startYear : currentYear,
        education_end: Number.isFinite(endYear) ? endYear : currentYear,
        present: formData.present,
      }

      await educationApi.createEducation(payload)
      toast({
        title: 'Success',
        description: 'Education added successfully',
      })
      setFormData({
        degree: '',
        institution: '',
        start: currentYear,
        end: currentYear,
        present: false,
      })
      setIsAdding(false)
      await fetchEducations()
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to add education',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteEducation = async (id: number) => {
    try {
      await educationApi.deleteEducation(id)
      toast({
        title: 'Success',
        description: 'Education deleted successfully',
      })
      await fetchEducations()
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete education',
        variant: 'destructive',
      })
    }
  }

  if (loading && !isAdding && educations.length === 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="w-4 h-4 animate-spin mr-2" />
          Loading...
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>📚 Education</CardTitle>
            <CardDescription>Manage your education information</CardDescription>
          </div>
          {!isAdding && (
            <Button variant="outline" size="sm" onClick={() => setIsAdding(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Education
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {educations.length === 0 && !isAdding ? (
          <p className="text-gray-600">No education information added yet</p>
        ) : (
          educations.map((education) => (
            <div key={education.id} className="p-4 border rounded-lg flex justify-between items-start">
              <div>
                <p className="font-semibold">{education.degree}</p>
                <p className="text-sm text-gray-600">{education.institution}</p>
                <p className="text-xs text-gray-500">
                  {yearForDisplay(education.start)} - {education.present ? 'Present' : yearForDisplay(education.end)}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => handleDeleteEducation(education.id)}>
                <Trash2 className="w-4 h-4 text-red-500" />
              </Button>
            </div>
          ))
        )}

        {isAdding && (
          <div className="space-y-4 p-4 border rounded-lg bg-gray-50">
            <div>
              <Label>Degree</Label>
              <Input value={formData.degree} onChange={(e) => setFormData({ ...formData, degree: e.target.value })} />
            </div>
            <div>
              <Label>Institution</Label>
              <Input value={formData.institution} onChange={(e) => setFormData({ ...formData, institution: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>Start Year</Label>
                <Input
                  type="number"
                  min={1900}
                  max={2100}
                  placeholder={String(currentYear)}
                  value={Number.isFinite(formData.start) ? formData.start : ''}
                  onChange={(e) => {
                    const v = e.target.value === '' ? currentYear : parseInt(e.target.value, 10)
                    setFormData({ ...formData, start: Number.isFinite(v) ? v : currentYear })
                  }}
                />
              </div>
              <div>
                <Label>End Year</Label>
                <Input
                  type="number"
                  min={1900}
                  max={2100}
                  placeholder={String(currentYear)}
                  value={formData.present ? (Number.isFinite(formData.start) ? formData.start : '') : (Number.isFinite(formData.end) ? formData.end : '')}
                  onChange={(e) => {
                    const v = e.target.value === '' ? currentYear : parseInt(e.target.value, 10)
                    setFormData({ ...formData, end: Number.isFinite(v) ? v : currentYear })
                  }}
                  disabled={formData.present}
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="education-present"
                checked={formData.present}
                onChange={(e) => setFormData({ ...formData, present: e.target.checked })}
              />
              <Label htmlFor="education-present" className="mb-0">
                I am currently studying here
              </Label>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleAddEducation} disabled={loading || !formData.degree || !formData.institution}>
                <Check className="w-4 h-4 mr-2" />
                Add Education
              </Button>
              <Button variant="outline" onClick={() => setIsAdding(false)}>
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// 🕉️ SPIRITUAL BACKGROUND SECTION
function SpiritualBackgroundSectionLegacy() {
  const { toast } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [religions, setReligions] = useState<any[]>([])
  const [castes, setCastes] = useState<any[]>([])
  const [subCastes, setSubCastes] = useState<any[]>([])
  
  const [gotras, setGotras] = useState<any[]>([])
  const [nadis, setNadis] = useState<any[]>([])

  const OTHER_VALUE = 'other'
  const [spiritualData, setSpiritualData] = useState({
    religion_id: '',
    caste_id: '',
    sub_caste_id: '',
    gotra_id: '',
    nadi_id: '',
    religion_other: '',
    caste_other: '',
    sub_caste_other: '',
    gotra_other: '',
    nadi_other: '',
    ethnicity: '',
    personal_value: '',
    family_value_id: '',
    community_value: '',
  })

  // Fetch spiritual background on mount
  useEffect(() => {
    const fetchSpiritual = async () => {
      try {
        const response = await spiritualBackgroundApi.getSpritualBackground()
        if (response.data) {
          const d = response.data
          const hasReligionId = d.religion_id != null && d.religion_id !== ''
          const hasCasteId = d.caste_id != null && d.caste_id !== ''
          const hasSubCasteId = d.sub_caste_id != null && d.sub_caste_id !== ''
          const hasGotraId = d.gotra_id != null && d.gotra_id !== ''
          const hasNadiId = d.nadi_id != null && d.nadi_id !== ''
          setSpiritualData({
            religion_id: hasReligionId ? String(d.religion_id) : (d.religion ? OTHER_VALUE : ''),
            caste_id: hasCasteId ? String(d.caste_id) : (d.caste ? OTHER_VALUE : ''),
            sub_caste_id: hasSubCasteId ? String(d.sub_caste_id) : (d.sub_caste ? OTHER_VALUE : ''),
            gotra_id: hasGotraId ? String(d.gotra_id) : (d.gotra ? OTHER_VALUE : ''),
            nadi_id: hasNadiId ? String(d.nadi_id) : (d.nadi ? OTHER_VALUE : ''),
            religion_other: !hasReligionId && d.religion ? String(d.religion) : '',
            caste_other: !hasCasteId && d.caste ? String(d.caste) : '',
            sub_caste_other: !hasSubCasteId && d.sub_caste ? String(d.sub_caste) : '',
            gotra_other: !hasGotraId && d.gotra ? String(d.gotra) : '',
            nadi_other: !hasNadiId && d.nadi ? String(d.nadi) : '',
            ethnicity: d.ethnicity || '',
            personal_value: d.personal_value || '',
            family_value_id: d.family_value_id || '',
            community_value: d.community_value || '',
          })
        }
      } catch (error) {
        console.error('Error fetching spiritual background:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchSpiritual()
  }, [])

  // Fetch religions from public API (/api/religions)
  useEffect(() => {
    const fetchReligions = async () => {
      try {
        const list = await spiritualBackgroundApi.getReligions()
        setReligions(Array.isArray(list) ? list : [])
      } catch (error) {
        console.error('Error fetching religions:', error)
        setReligions([])
      }
    }

    fetchReligions()
  }, [])

  // Fetch castes when religion changes (skip when "Other" selected)
  useEffect(() => {
    const rid = spiritualData.religion_id
    if (!rid || rid === OTHER_VALUE) {
      setCastes([])
      setSubCastes([])
      setGotras([])
      setNadis([])
      return
    }

    const fetchCastes = async () => {
      try {
        const list = await spiritualBackgroundApi.getCastes(rid)
        setCastes(Array.isArray(list) ? list : [])
        setSubCastes([])
        setGotras([])
        setNadis([])
      } catch (error) {
        console.error('Error fetching castes:', error)
        setCastes([])
      }
    }

    fetchCastes()
  }, [spiritualData.religion_id])

  // Fetch sub-castes, gotras, nadis when caste changes (skip when "Other" selected)
  useEffect(() => {
    const cid = spiritualData.caste_id
    if (!cid || cid === OTHER_VALUE) {
      setSubCastes([])
      setGotras([])
      setNadis([])
      return
    }

    const fetchSubCastesAndRelated = async () => {
      try {
        const [subCastesRes, gotrasRes, nadisRes] = await Promise.all([
          spiritualBackgroundApi.getSubCastes(cid),
          spiritualBackgroundApi.getGotras(cid),
          spiritualBackgroundApi.getNadis(cid),
        ])

        setSubCastes(Array.isArray(subCastesRes) ? subCastesRes : [])
        if (gotrasRes.data && Array.isArray(gotrasRes.data)) {
          setGotras(gotrasRes.data)
        }
        if (nadisRes.data && Array.isArray(nadisRes.data)) {
          setNadis(nadisRes.data)
        }
      } catch (error) {
        console.error('Error fetching sub-castes, gotras, nadis:', error)
      }
    }

    fetchSubCastesAndRelated()
  }, [spiritualData.caste_id])

  const handleSave = async () => {
    try {
      setLoading(true)
      const payload: any = {
        ...spiritualData,
        ethnicity: spiritualData.ethnicity?.trim?.() || '',
        personal_value: spiritualData.personal_value?.trim?.() || '',
        family_value_id: spiritualData.family_value_id || '',
        community_value: spiritualData.community_value?.trim?.() || '',
      }
      if (spiritualData.religion_id === OTHER_VALUE) {
        payload.religion = spiritualData.religion_other?.trim?.() || ''
        payload.religion_id = ''
      }
      if (spiritualData.caste_id === OTHER_VALUE) {
        payload.caste = spiritualData.caste_other?.trim?.() || ''
        payload.caste_id = ''
      }
      if (spiritualData.sub_caste_id === OTHER_VALUE) {
        payload.sub_caste = spiritualData.sub_caste_other?.trim?.() || ''
        payload.sub_caste_id = ''
      }
      if (spiritualData.gotra_id === OTHER_VALUE) {
        payload.gotra = spiritualData.gotra_other?.trim?.() || ''
        payload.gotra_id = ''
      }
      if (spiritualData.nadi_id === OTHER_VALUE) {
        payload.nadi = spiritualData.nadi_other?.trim?.() || ''
        payload.nadi_id = ''
      }
      await spiritualBackgroundApi.updateSpiritualBackground(payload)
      toast({
        title: 'Success',
        description: 'Spiritual background updated successfully',
      })
      setIsEditing(false)
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update spiritual background',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="w-4 h-4 animate-spin mr-2" />
          Loading...
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>🕉️ Spiritual Background</CardTitle>
            <CardDescription>Religion, caste, and spiritual information</CardDescription>
          </div>
          {!isEditing && (
            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
              <Edit3 className="w-4 h-4 mr-2" />
              Edit
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isEditing ? (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Religion</p>
              <p className="font-semibold">
                {spiritualData.religion_id === OTHER_VALUE ? spiritualData.religion_other || '—' : (religions.find((r: any) => String(r.id) === String(spiritualData.religion_id))?.name || '—')}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Caste</p>
              <p className="font-semibold">
                {spiritualData.caste_id === OTHER_VALUE ? spiritualData.caste_other || '—' : (castes.find((c: any) => String(c.id) === String(spiritualData.caste_id))?.name || '—')}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Sub Caste</p>
              <p className="font-semibold">
                {spiritualData.sub_caste_id === OTHER_VALUE ? spiritualData.sub_caste_other || '—' : (subCastes.find((s: any) => String(s.id) === String(spiritualData.sub_caste_id))?.name || '—')}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Gotra</p>
              <p className="font-semibold">
                {spiritualData.gotra_id === OTHER_VALUE ? spiritualData.gotra_other || '—' : (gotras.find((g: any) => String(g.id) === String(spiritualData.gotra_id))?.name || '—')}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Nadi</p>
              <p className="font-semibold">
                {spiritualData.nadi_id === OTHER_VALUE ? spiritualData.nadi_other || '—' : (nadis.find((n: any) => String(n.id) === String(spiritualData.nadi_id))?.name || '—')}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Ethnicity</p>
              <p className="font-semibold">{spiritualData.ethnicity || '-'}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <Label>Religion</Label>
              <Select
                value={spiritualData.religion_id ? String(spiritualData.religion_id) : ''}
                onValueChange={(value) =>
                  setSpiritualData({
                    ...spiritualData,
                    religion_id: value,
                    religion_other: value === OTHER_VALUE ? spiritualData.religion_other : '',
                    caste_id: '',
                    caste_other: '',
                    sub_caste_id: '',
                    sub_caste_other: '',
                    gotra_id: '',
                    gotra_other: '',
                    nadi_id: '',
                    nadi_other: '',
                  })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select religion" />
                </SelectTrigger>
                <SelectContent>
                  {religions.map((religion: any) => (
                    <SelectItem key={religion.id} value={String(religion.id)}>
                      {religion.name}
                    </SelectItem>
                  ))}
                  {religions.length > 0 && !religions.some((r: any) => r.name === 'Other') && (
                    <SelectItem value={OTHER_VALUE}>Other</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            {spiritualData.religion_id === OTHER_VALUE && (
              <div>
                <Label>Other Religion</Label>
                <Input
                  value={spiritualData.religion_other}
                  onChange={(e) => setSpiritualData({ ...spiritualData, religion_other: e.target.value })}
                  placeholder="Enter your religion"
                  className="w-full"
                />
              </div>
            )}

            <div>
              <Label>Caste</Label>
              <Select
                value={spiritualData.caste_id ? String(spiritualData.caste_id) : ''}
                onValueChange={(value) =>
                  setSpiritualData({
                    ...spiritualData,
                    caste_id: value,
                    caste_other: value === OTHER_VALUE ? spiritualData.caste_other : '',
                    sub_caste_id: '',
                    sub_caste_other: '',
                    gotra_id: '',
                    gotra_other: '',
                    nadi_id: '',
                    nadi_other: '',
                  })
                }
                disabled={!spiritualData.religion_id}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={spiritualData.religion_id === OTHER_VALUE ? "Select or type below" : "Select caste"} />
                </SelectTrigger>
                <SelectContent>
                  {castes.map((caste: any) => (
                    <SelectItem key={caste.id} value={String(caste.id)}>
                      {caste.name}
                    </SelectItem>
                  ))}
                  {(castes.length > 0 || spiritualData.religion_id === OTHER_VALUE) && !castes.some((c: any) => c.name === 'Other') && (
                    <SelectItem value={OTHER_VALUE}>Other</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            {spiritualData.caste_id === OTHER_VALUE && (
              <div>
                <Label>Other Caste</Label>
                <Input
                  value={spiritualData.caste_other}
                  onChange={(e) => setSpiritualData({ ...spiritualData, caste_other: e.target.value })}
                  placeholder="Enter your caste"
                  className="w-full"
                />
              </div>
            )}

            <div>
              <Label>Sub Caste</Label>
              <Select
                value={spiritualData.sub_caste_id ? String(spiritualData.sub_caste_id) : ''}
                onValueChange={(value) =>
                  setSpiritualData({
                    ...spiritualData,
                    sub_caste_id: value,
                    sub_caste_other: value === OTHER_VALUE ? spiritualData.sub_caste_other : '',
                  })
                }
                disabled={!spiritualData.caste_id || spiritualData.caste_id === OTHER_VALUE}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select sub caste" />
                </SelectTrigger>
                <SelectContent>
                  {subCastes.map((subCaste: any) => (
                    <SelectItem key={subCaste.id} value={String(subCaste.id)}>
                      {subCaste.name}
                    </SelectItem>
                  ))}
                  {subCastes.length > 0 && !subCastes.some((s: any) => s.name === 'Other') && (
                    <SelectItem value={OTHER_VALUE}>Other</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            {spiritualData.sub_caste_id === OTHER_VALUE && (
              <div>
                <Label>Other Sub-caste</Label>
                <Input
                  value={spiritualData.sub_caste_other}
                  onChange={(e) => setSpiritualData({ ...spiritualData, sub_caste_other: e.target.value })}
                  placeholder="Enter your sub-caste"
                  className="w-full"
                />
              </div>
            )}

            <div>
              <Label>Gotra</Label>
              <Select
                value={spiritualData.gotra_id && spiritualData.gotra_id !== OTHER_VALUE ? String(spiritualData.gotra_id) : (spiritualData.gotra_id === OTHER_VALUE ? OTHER_VALUE : SELECT_EMPTY_VALUE)}
                onValueChange={(value) =>
                  setSpiritualData({
                    ...spiritualData,
                    gotra_id: value === SELECT_EMPTY_VALUE ? '' : value,
                    gotra_other: value === OTHER_VALUE ? spiritualData.gotra_other : '',
                  })
                }
                disabled={!spiritualData.caste_id || spiritualData.caste_id === OTHER_VALUE}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select gotra (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={SELECT_EMPTY_VALUE}>—</SelectItem>
                  {gotras.map((gotra: any) => (
                    <SelectItem key={gotra.id} value={String(gotra.id)}>
                      {gotra.name}
                    </SelectItem>
                  ))}
                  {gotras.length > 0 && !gotras.some((g: any) => g.name === 'Other') && (
                    <SelectItem value={OTHER_VALUE}>Other</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            {spiritualData.gotra_id === OTHER_VALUE && (
              <div>
                <Label>Other Gotra</Label>
                <Input
                  value={spiritualData.gotra_other}
                  onChange={(e) => setSpiritualData({ ...spiritualData, gotra_other: e.target.value })}
                  placeholder="Enter your gotra"
                  className="w-full"
                />
              </div>
            )}

            <div>
              <Label>Nadi</Label>
              <Select
                value={spiritualData.nadi_id ? String(spiritualData.nadi_id) : ''}
                onValueChange={(value) =>
                  setSpiritualData({
                    ...spiritualData,
                    nadi_id: value,
                    nadi_other: value === OTHER_VALUE ? spiritualData.nadi_other : '',
                  })
                }
                disabled={!spiritualData.caste_id || spiritualData.caste_id === OTHER_VALUE}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select nadi" />
                </SelectTrigger>
                <SelectContent>
                  {nadis.map((nadi: any) => (
                    <SelectItem key={nadi.id} value={String(nadi.id)}>
                      {nadi.name}
                    </SelectItem>
                  ))}
                  {nadis.length > 0 && !nadis.some((n: any) => n.name === 'Other') && (
                    <SelectItem value={OTHER_VALUE}>Other</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            {spiritualData.nadi_id === OTHER_VALUE && (
              <div>
                <Label>Other Nadi</Label>
                <Input
                  value={spiritualData.nadi_other}
                  onChange={(e) => setSpiritualData({ ...spiritualData, nadi_other: e.target.value })}
                  placeholder="Enter your nadi"
                  className="w-full"
                />
              </div>
            )}

            <div>
              <Label>Ethnicity</Label>
              <Input
                value={spiritualData.ethnicity}
                onChange={(e) =>
                  setSpiritualData({ ...spiritualData, ethnicity: e.target.value })
                }
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button onClick={handleSave} disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
                Save
              </Button>
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
