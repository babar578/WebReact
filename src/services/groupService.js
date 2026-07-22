import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { emptyGroup, normalizeGroup, toMdl_tSTI_IMGroups } from '../models/GroupModel'

/**
 * Inventory Group CRUD service — maps to tSC_GroupController endpoints.
 *
 * API integration:
 *   LIST        → GET  /api/tSC_Group/GettSC_IMGroupAsync
 *   GET BY CODE → POST /api/tSC_Group/GettSC_IMGroupByCodeAsync
 *   SAVE        → POST /api/tSC_Group/SaveUpdatetSC_IMGroupAsync  (pIsForSave: true,  pGroupCode: 0)
 *   UPDATE      → POST /api/tSC_Group/SaveUpdatetSC_IMGroupAsync  (pIsForSave: false, pGroupCode: groupCode)
 *   DELETE      → POST /api/tSC_Group/DeletettSC_IMGroupAsync
 *
 * Request envelope:
 *   { pIsForSave, pGroupCode, pXmlData: "", pMdl_tSTI_IMGroups: { groupCode, groupName, … camelCase } }
 */

const getMachId = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `WEB-${window.location.hostname}`
  }
  return 'WEB'
}

/** Build criteria wrapper expected by tSC_GroupController */
function buildCriteria({ isForSave, groupCode, model }) {
  return {
    pIsForSave: Boolean(isForSave),
    pGroupCode: Number(groupCode) || 0,
    pXmlData: '',
    pMdl_tSTI_IMGroups: model,
  }
}

export const groupService = {
  /** GET /api/tSC_Group/GettSC_IMGroupAsync — group grid */
  async getGroups() {
    const { data } = await apiClient.get(API_ENDPOINTS.TSC_GROUP.LIST)
    const rows = Array.isArray(data) ? data : []
    return rows.map(normalizeGroup)
  },

  /**
   * POST /api/tSC_Group/GettSC_IMGroupByCodeAsync
   * Request: { pIsForSave: true, pGroupCode, pXmlData: "", pMdl_tSTI_IMGroups: { …empty model } }
   */
  async getGroupByCode(groupCode) {
    const code = Number(groupCode)
    if (!code) throw new Error('Group code is required')

    try {
      const { data } = await apiClient.post(
        API_ENDPOINTS.TSC_GROUP.GET_BY_CODE,
        buildCriteria({ isForSave: true, groupCode: code, model: toMdl_tSTI_IMGroups(emptyGroup()) })
      )
      if (data?.groupCode != null || data?.GroupCode != null) return normalizeGroup(data)
    } catch {
      // GetByCode may fail — fall through to list lookup
    }

    const groups = await this.getGroups()
    const match = groups.find((g) => Number(g.GroupCode) === code)
    if (!match) throw new Error('Group not found')
    return match
  },

  /**
   * POST /api/tSC_Group/SaveUpdatetSC_IMGroupAsync
   * Create: pIsForSave true,  pGroupCode 0
   * Update: pIsForSave false, pGroupCode = existing groupCode
   */
  async saveGroup(formData, { isForSave, auditUser } = {}) {
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()
    const now = new Date().toISOString()

    const model = isForSave
      ? toMdl_tSTI_IMGroups(formData, { uName: username, machID: machId, eTime: now })
      : toMdl_tSTI_IMGroups(formData, { uNameLM: username, machIDLM: machId, eTimeLM: now })

    const groupCode = isForSave ? 0 : model.groupCode

    const criteria = buildCriteria({
      isForSave,
      groupCode,
      model,
    })

    const { data } = await apiClient.post(API_ENDPOINTS.TSC_GROUP.SAVE_UPDATE, criteria)
    return data
  },

  create(formData, auditUser) {
    return this.saveGroup({ ...emptyGroup(), ...formData, GroupCode: 0 }, {
      isForSave: true,
      auditUser,
    })
  },

  update(formData, auditUser) {
    return this.saveGroup(formData, { isForSave: false, auditUser })
  },

  /**
   * POST /api/tSC_Group/DeletettSC_IMGroupAsync
   * Request: { pIsForSave: true, pGroupCode, pXmlData: "", pMdl_tSTI_IMGroups: { groupCode, … } }
   */
  async deleteGroup(groupCode, groupRow, auditUser) {
    const code = Number(groupCode)
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()

    const source = groupRow || (await this.getGroupByCode(code))
    const model = toMdl_tSTI_IMGroups(source, {
      uName: username,
      machID: machId,
      groupCode: code,
    })

    const criteria = buildCriteria({
      isForSave: true,
      groupCode: code,
      model,
    })

    const { data } = await apiClient.post(API_ENDPOINTS.TSC_GROUP.DELETE, criteria)
    return data
  },
}

export { emptyGroup, normalizeGroup }
