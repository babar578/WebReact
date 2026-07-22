import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'

/**
 * Default empty user model — mirrors Mdl_tSC_U from bmSmartX.MODELS.
 * Used when initializing create/edit forms.
 */
export const emptyUser = () => ({
  UName: '',
  UPwd: '',
  UFName: '',
  UDesignation: '',
  UGender: 'M',
  UTitle: 'Mr',
  UEmail: '',
  UTypeCode: 1,
  IsFetchMS: false,
  IsSA: false,
  IsActive: true,
  IsLocked: false,
  UID: '00000000-0000-0000-0000-000000000000',
  PrmArea: '',
  MenuRights: '',
})

/** Map API user (camelCase or PascalCase) to form/API payload shape */
export const normalizeUser = (user) => {
  if (!user) return emptyUser()
  return {
    UName: user.UName || user.uName || '',
    UPwd: user.UPwd || user.uPwd || '',
    UFName: user.UFName || user.ufName || '',
    UDesignation: user.UDesignation || user.uDesignation || '',
    UGender: String(user.UGender ?? user.uGender ?? 'M').charAt(0),
    UTitle: user.UTitle || user.uTitle || 'Mr',
    UEmail: user.UEmail || user.uEmail || '',
    UTypeCode: user.UTypeCode ?? user.uTypeCode ?? 1,
    IsFetchMS: user.IsFetchMS ?? user.isFetchMS ?? false,
    IsSA: user.IsSA ?? user.isSA ?? false,
    IsActive: user.IsActive ?? user.isActive ?? true,
    IsLocked: user.IsLocked ?? user.isLocked ?? false,
    UID: user.UID || user.uid || '00000000-0000-0000-0000-000000000000',
    PrmArea: user.PrmArea || user.prmArea || '',
    MenuRights: user.MenuRights || user.menuRights || '',
  }
}

/**
 * User CRUD service — maps to tSC_UController endpoints.
 *
 * Backend note: There is no dedicated DELETE stored procedure for users.
 * "Delete" is implemented as soft-delete (IsActive = false) via SaveUpdateTSC_UAsync.
 */
export const userService = {
  /** GET /api/tSC_U/GetTSC_UAsync — returns Mdl_tSC_U[] */
  async getAll() {
    const { data } = await apiClient.get(API_ENDPOINTS.TSC_U.LIST)
    return Array.isArray(data) ? data : []
  },

  /**
   * POST /api/tSC_U/GetTSC_UByCodeAsync
   * @param {string} username — sent as pUsername in Mdl_tSC_UCriteria
   */
  async getByUsername(username) {
    try {
      const { data } = await apiClient.post(API_ENDPOINTS.TSC_U.GET_BY_CODE, {
        pUsername: username,
      })
      if (data?.uName || data?.UName) return normalizeUser(data)
    } catch (err) {
      if (err.response?.status !== 404) throw err
    }

    // Fallback when GetTSC_UByCodeAsync fails — find user from list
    const users = await this.getAll()
    const match = users.find(
      (u) => (u.uName || u.UName)?.toLowerCase() === username?.toLowerCase()
    )
    if (!match) throw new Error('User not found')
    return normalizeUser(match)
  },

  /**
   * POST /api/tSC_U/SaveUpdateTSC_UAsync
   * @param {object} user — Mdl_tSC_U fields
   * @param {boolean} isForSave — true = insert (pIsForSave), false = update
   */
  async saveOrUpdate(user, isForSave) {
    const payload = {
      pIsForSave: isForSave,
      pUsername: user.UName,
      pMdl_tSC_U: user,
    }
    const { data } = await apiClient.post(API_ENDPOINTS.TSC_U.SAVE_UPDATE, payload)
    return data
  },

  /** Create new user — pIsForSave: true triggers usp_tSC_U_I */
  create(user) {
    return this.saveOrUpdate(user, true)
  },

  /** Update existing user — pIsForSave: false triggers usp_tSC_U_U */
  update(user) {
    return this.saveOrUpdate(user, false)
  },

  /**
   * Soft-delete: deactivate user via update API.
   * The backend has no DELETE endpoint for tSC_U (see Esp_tSC_U enum).
   */
  async deactivate(username) {
    const user = await this.getByUsername(username)
    return this.update({ ...user, IsActive: false })
  },
}
