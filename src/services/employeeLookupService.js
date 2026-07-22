import { employeeService } from './employeeService'
import { ajvLookupService } from './ajvLookupService'

/** Employee options for dropdowns — uses shared AJV lookup + cache */
export const employeeLookupService = {
  getEmployeeOptions: (options) => ajvLookupService.getEmployees(options),
  getEmployees: () => employeeService.getEmployees(),
}
