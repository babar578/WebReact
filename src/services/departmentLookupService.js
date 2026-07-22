import { departmentService } from './departmentService'
import { employeeService } from './employeeService'
import { ajvLookupService } from './ajvLookupService'

/** Department options for dropdowns — uses shared AJV lookup + cache */
export const departmentLookupService = {
  getDepartmentOptions: (options) => ajvLookupService.getDepartments(options),
  getDepartments: () => departmentService.getDepartments(),
}
