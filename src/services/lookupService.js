import { departmentService } from './departmentService'

/**
 * Reusable lookup helpers for dropdown fields across setup modules.
 *
 * Department lookup is used by the Employee module (and future modules that
 * need a DeptCode → DeptName selector). Centralizing here avoids duplicating
 * filter logic in every form component.
 */
export const lookupService = {
  /**
   * Active departments for dropdowns — GET GettST_DeptAsync, client-filter isActive.
   * @returns {Promise<Array<{ DeptCode, DeptName, IsActive }>>}
   */
  async getActiveDepartments() {
    const departments = await departmentService.getDepartments()
    return departments.filter((d) => d.IsActive)
  },
}
