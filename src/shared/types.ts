import z from "zod";

// Personnel Schema and Type
export const PersonnelSchema = z.object({
  id: z.number(),
  name: z.string(),
  rank: z.string(),
  re_number: z.string(),
  is_active: z.boolean(),
  is_supervisor: z.boolean(),
  can_manage: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CreatePersonnelSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  rank: z.string().min(1, "Posto/graduação é obrigatório"),
  re_number: z.string().min(1, "RE é obrigatório"),
  is_supervisor: z.boolean().optional(),
  can_manage: z.boolean().optional(),
});

export type Personnel = z.infer<typeof PersonnelSchema>;
export type CreatePersonnel = z.infer<typeof CreatePersonnelSchema>;

// Weekly Schedule Schema and Type
export const WeeklyScheduleSchema = z.object({
  id: z.number(),
  week_start_date: z.string(),
  week_end_date: z.string(),
  title: z.string().nullable(),
  is_active: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CreateWeeklyScheduleSchema = z.object({
  week_start_date: z.string(),
  week_end_date: z.string(),
  title: z.string().optional(),
});

export type WeeklySchedule = z.infer<typeof WeeklyScheduleSchema>;
export type CreateWeeklySchedule = z.infer<typeof CreateWeeklyScheduleSchema>;

// Absence Schema and Type
export const AbsenceSchema = z.object({
  id: z.number(),
  personnel_id: z.number(),
  weekly_schedule_id: z.number(),
  absence_type: z.string(),
  day_of_week: z.string().nullable(),
  period: z.string().nullable(),
  description: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CreateAbsenceSchema = z.object({
  personnel_id: z.number(),
  weekly_schedule_id: z.number(),
  absence_type: z.enum(["full_leave", "half_leave_1", "half_leave_2", "physical_activity_tue", "physical_activity_thu", "external_mission"]),
  day_of_week: z.string().optional(),
  period: z.string().optional(),
  description: z.string().optional(),
}).refine((data) => {
  // Full leave requires only day_of_week
  if (data.absence_type === 'full_leave') {
    return !!data.day_of_week;
  }
  // Half leaves require both day_of_week and period
  if (['half_leave_1', 'half_leave_2'].includes(data.absence_type)) {
    return !!data.day_of_week && !!data.period;
  }
  // Physical activities require period
  if (['physical_activity_tue', 'physical_activity_thu'].includes(data.absence_type)) {
    return !!data.period;
  }
  // External missions require description
  if (data.absence_type === 'external_mission') {
    return !!data.description;
  }
  return true;
}, {
  message: "Missing required fields for the selected absence type"
});

export type Absence = z.infer<typeof AbsenceSchema>;
export type CreateAbsence = z.infer<typeof CreateAbsenceSchema>;

// Combined types for display
export type PersonnelWithAbsences = Personnel & {
  absences: Absence[];
};

export type WeeklyScheduleWithData = WeeklySchedule & {
  personnel: PersonnelWithAbsences[];
};
