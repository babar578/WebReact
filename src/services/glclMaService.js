import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { padFourDigits, padTwoDigits } from '../modules/glcl/glclAbbrUtils'

/**
 * Auto-abbreviation MA APIs — return the next *local* segment only.
 * Compose with parent abbr on save (legacy Blazor behavior).
 */
export const glclMaService = {
  /**
   * @param {{ pGLCL1Code: number, pGLCL2Abbr?: string }} body
   * @returns {Promise<string>} local 2-digit L2 segment
   */
  async getNextGlcl2Local(body) {
    try {
      const { data } = await apiClient.post(API_ENDPOINTS.TSTI_GLCL_MAS.GLCL2, body)
      const raw = data?.glcl2Abbr ?? data?.GLCL2Abbr ?? data?.Glcl2Abbr ?? ''
      return padTwoDigits(raw)
    } catch {
      return ''
    }
  },

  /**
   * @param {{ pGLCL2Code: number, pGLCL3Abbr?: string }} body
   * @returns {Promise<string>} local 2-digit L3 segment
   */
  async getNextGlcl3Local(body) {
    try {
      const { data } = await apiClient.post(API_ENDPOINTS.TSTI_GLCL_MAS.GLCL3, body)
      const raw = data?.glcl3Abbr ?? data?.GLCL3Abbr ?? data?.Glcl3Abbr ?? ''
      return padTwoDigits(raw)
    } catch {
      return ''
    }
  },

  /**
   * @param {{ pGLCL3Code: number, pGLCL4Abbr: string }} body — pGLCL4Abbr = parent GLCL3Abbr
   * @returns {Promise<string>} local 4-digit L4 segment
   */
  async getNextGlcl4Local(body) {
    try {
      const { data } = await apiClient.post(API_ENDPOINTS.TSTI_GLCL_MAS.GLCL4, body)
      const raw = data?.glcl4Abbr ?? data?.GLCL4Abbr ?? data?.Glcl4Abbr ?? ''
      return padFourDigits(raw)
    } catch {
      return ''
    }
  },
}
