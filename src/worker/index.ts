import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { cors } from "hono/cors";
import { 
  CreatePersonnelSchema,
  CreateWeeklyScheduleSchema,
  CreateAbsenceSchema,
  type Personnel,
  type WeeklySchedule,
  type Absence,
  type PersonnelWithAbsences,
  type WeeklyScheduleWithData
} from "@/shared/types";

type Env = {
  DB: D1Database;
  [key: string]: unknown;
};

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors());



// Personnel routes
app.get("/api/personnel", async (c) => {
  const db = c.env.DB;
  const result = await db.prepare("SELECT * FROM personnel WHERE is_active = 1 ORDER BY rank, name").all();
  return c.json(result.results as Personnel[]);
});

app.post("/api/personnel", zValidator("json", CreatePersonnelSchema), async (c) => {
  const db = c.env.DB;
  const data = c.req.valid("json");
  
  // Check if user has manage permissions (basic auth simulation)
  const authHeader = c.req.header('x-user-id');
  if (authHeader) {
    const userId = parseInt(authHeader);
    const currentUser = await db.prepare("SELECT * FROM personnel WHERE id = ? AND is_active = 1").bind(userId).first() as Personnel;
    
    if (!currentUser || (!currentUser.is_supervisor && !currentUser.can_manage)) {
      return c.json({ error: "Insufficient permissions to create personnel" }, 403);
    }
  }
  
  // Set can_manage for specific users
  let canManage = data.can_manage || false;
  if ((data.rank === '1º SGT PM' && data.name === 'JULIANO MACHADO DOS PASSOS') ||
      (data.rank === 'CB PM' && data.name === 'CRISTIANO GUIRALDI') ||
      (data.rank === 'SD PM' && data.name === 'JONATHAN HENRIQUE DOS SANTOS')) {
    canManage = true;
  }
  
  const result = await db.prepare(`
    INSERT INTO personnel (name, rank, re_number, is_active, is_supervisor, can_manage, created_at, updated_at) 
    VALUES (?, ?, ?, 1, ?, ?, datetime('now'), datetime('now'))
  `).bind(data.name, data.rank, data.re_number, data.is_supervisor || false, canManage).run();
  
  if (result.success) {
    const personnel = await db.prepare("SELECT * FROM personnel WHERE id = ?").bind(result.meta.last_row_id).first() as Personnel;
    return c.json(personnel, 201);
  }
  
  return c.json({ error: "Failed to create personnel" }, 500);
});

app.put("/api/personnel/:id", zValidator("json", CreatePersonnelSchema), async (c) => {
  const db = c.env.DB;
  const id = c.req.param("id");
  const data = c.req.valid("json");
  
  // Check if user has manage permissions
  const authHeader = c.req.header('x-user-id');
  if (authHeader) {
    const userId = parseInt(authHeader);
    const currentUser = await db.prepare("SELECT * FROM personnel WHERE id = ? AND is_active = 1").bind(userId).first() as Personnel;
    
    if (!currentUser || (!currentUser.is_supervisor && !currentUser.can_manage)) {
      return c.json({ error: "Insufficient permissions to update personnel" }, 403);
    }
  }
  
  // Set can_manage for specific users
  let canManage = data.can_manage || false;
  if ((data.rank === '1º SGT PM' && data.name === 'JULIANO MACHADO DOS PASSOS') ||
      (data.rank === 'CB PM' && data.name === 'CRISTIANO GUIRALDI') ||
      (data.rank === 'SD PM' && data.name === 'JONATHAN HENRIQUE DOS SANTOS')) {
    canManage = true;
  }
  
  const result = await db.prepare(`
    UPDATE personnel 
    SET name = ?, rank = ?, re_number = ?, is_supervisor = ?, can_manage = ?, updated_at = datetime('now') 
    WHERE id = ? AND is_active = 1
  `).bind(data.name, data.rank, data.re_number, data.is_supervisor || false, canManage, id).run();
  
  if (result.success) {
    const personnel = await db.prepare("SELECT * FROM personnel WHERE id = ?").bind(id).first() as Personnel;
    return c.json(personnel);
  }
  
  return c.json({ error: "Failed to update personnel" }, 500);
});

app.delete("/api/personnel/:id", async (c) => {
  const db = c.env.DB;
  const id = c.req.param("id");
  
  // Check if user has manage permissions
  const authHeader = c.req.header('x-user-id');
  if (authHeader) {
    const userId = parseInt(authHeader);
    const currentUser = await db.prepare("SELECT * FROM personnel WHERE id = ? AND is_active = 1").bind(userId).first() as Personnel;
    
    if (!currentUser || (!currentUser.is_supervisor && !currentUser.can_manage)) {
      return c.json({ error: "Insufficient permissions to delete personnel" }, 403);
    }
  }
  
  const result = await db.prepare("UPDATE personnel SET is_active = 0, updated_at = datetime('now') WHERE id = ?").bind(id).run();
  
  if (result.success) {
    return c.json({ message: "Personnel deactivated successfully" });
  }
  
  return c.json({ error: "Failed to deactivate personnel" }, 500);
});

// Weekly schedule routes
app.get("/api/schedules", async (c) => {
  const db = c.env.DB;
  const result = await db.prepare("SELECT * FROM weekly_schedules WHERE is_active = 1 ORDER BY week_start_date DESC").all();
  return c.json(result.results as WeeklySchedule[]);
});

app.post("/api/schedules", zValidator("json", CreateWeeklyScheduleSchema), async (c) => {
  const db = c.env.DB;
  const data = c.req.valid("json");
  
  // Check if user has manage permissions
  const authHeader = c.req.header('x-user-id');
  if (authHeader) {
    const userId = parseInt(authHeader);
    const currentUser = await db.prepare("SELECT * FROM personnel WHERE id = ? AND is_active = 1").bind(userId).first() as Personnel;
    
    if (!currentUser || (!currentUser.is_supervisor && !currentUser.can_manage)) {
      return c.json({ error: "Insufficient permissions to create schedules" }, 403);
    }
  }
  
  // Ensure dates are in proper format (YYYY-MM-DD)
  const formatDate = (dateStr: string) => {
    // If it's already in YYYY-MM-DD format, return as is
    if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
      return dateStr;
    }
    
    // Try to parse and format
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) {
        throw new Error('Invalid date');
      }
      const year = date.getFullYear();
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const day = date.getDate().toString().padStart(2, '0');
      return `${year}-${month}-${day}`;
    } catch (error) {
      console.error('Date formatting error:', error);
      return dateStr; // Return original if formatting fails
    }
  };
  
  const formattedStartDate = formatDate(data.week_start_date);
  const formattedEndDate = formatDate(data.week_end_date);
  
  const result = await db.prepare(`
    INSERT INTO weekly_schedules (week_start_date, week_end_date, title, is_active, created_at, updated_at) 
    VALUES (?, ?, ?, 1, datetime('now'), datetime('now'))
  `).bind(formattedStartDate, formattedEndDate, data.title || null).run();
  
  if (result.success) {
    const schedule = await db.prepare("SELECT * FROM weekly_schedules WHERE id = ?").bind(result.meta.last_row_id).first() as WeeklySchedule;
    return c.json(schedule, 201);
  }
  
  return c.json({ error: "Failed to create schedule" }, 500);
});

app.get("/api/schedules/:id", async (c) => {
  const db = c.env.DB;
  const id = c.req.param("id");
  
  // Get schedule
  const schedule = await db.prepare("SELECT * FROM weekly_schedules WHERE id = ? AND is_active = 1").bind(id).first() as WeeklySchedule;
  
  if (!schedule) {
    return c.json({ error: "Schedule not found" }, 404);
  }
  
  // Get all personnel with their absences for this schedule (excluding supervisors)
  const personnel = await db.prepare("SELECT * FROM personnel WHERE is_active = 1 AND is_supervisor = 0 ORDER BY rank, name").all();
  const absences = await db.prepare("SELECT * FROM absences WHERE weekly_schedule_id = ?").bind(id).all();
  
  const personnelWithAbsences: PersonnelWithAbsences[] = (personnel.results as Personnel[]).map(person => ({
    ...person,
    absences: (absences.results as Absence[]).filter(absence => absence.personnel_id === person.id)
  }));
  
  const scheduleWithData: WeeklyScheduleWithData = {
    ...schedule,
    personnel: personnelWithAbsences
  };
  
  return c.json(scheduleWithData);
});

app.put("/api/schedules/:id", zValidator("json", CreateWeeklyScheduleSchema), async (c) => {
  const db = c.env.DB;
  const id = c.req.param("id");
  const data = c.req.valid("json");
  
  // Check if user has manage permissions
  const authHeader = c.req.header('x-user-id');
  if (authHeader) {
    const userId = parseInt(authHeader);
    const currentUser = await db.prepare("SELECT * FROM personnel WHERE id = ? AND is_active = 1").bind(userId).first() as Personnel;
    
    if (!currentUser || (!currentUser.is_supervisor && !currentUser.can_manage)) {
      return c.json({ error: "Insufficient permissions to update schedules" }, 403);
    }
  }
  
  console.log('Updating schedule with data:', data);
  
  // Ensure dates are in proper format (YYYY-MM-DD)
  const formatDate = (dateStr: string) => {
    // If it's already in YYYY-MM-DD format, return as is
    if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
      return dateStr;
    }
    
    // Try to parse and format
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) {
        throw new Error('Invalid date');
      }
      const year = date.getFullYear();
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const day = date.getDate().toString().padStart(2, '0');
      return `${year}-${month}-${day}`;
    } catch (error) {
      console.error('Date formatting error:', error);
      return dateStr; // Return original if formatting fails
    }
  };
  
  const formattedStartDate = formatDate(data.week_start_date);
  const formattedEndDate = formatDate(data.week_end_date);
  
  console.log('Formatted dates:', { start: formattedStartDate, end: formattedEndDate });
  
  const result = await db.prepare(`
    UPDATE weekly_schedules 
    SET week_start_date = ?, week_end_date = ?, title = ?, updated_at = datetime('now') 
    WHERE id = ? AND is_active = 1
  `).bind(formattedStartDate, formattedEndDate, data.title || null, id).run();
  
  if (result.success) {
    const schedule = await db.prepare("SELECT * FROM weekly_schedules WHERE id = ?").bind(id).first() as WeeklySchedule;
    console.log('Updated schedule:', schedule);
    return c.json(schedule);
  }
  
  return c.json({ error: "Failed to update schedule" }, 500);
});

app.delete("/api/schedules/:id", async (c) => {
  const db = c.env.DB;
  const id = c.req.param("id");
  
  // Check if user has manage permissions
  const authHeader = c.req.header('x-user-id');
  if (authHeader) {
    const userId = parseInt(authHeader);
    const currentUser = await db.prepare("SELECT * FROM personnel WHERE id = ? AND is_active = 1").bind(userId).first() as Personnel;
    
    if (!currentUser || (!currentUser.is_supervisor && !currentUser.can_manage)) {
      return c.json({ error: "Insufficient permissions to delete schedules" }, 403);
    }
  }
  
  // First, delete all related absences
  await db.prepare("DELETE FROM absences WHERE weekly_schedule_id = ?").bind(id).run();
  
  // Then, deactivate the schedule
  const result = await db.prepare("UPDATE weekly_schedules SET is_active = 0, updated_at = datetime('now') WHERE id = ?").bind(id).run();
  
  if (result.success) {
    return c.json({ message: "Schedule deleted successfully" });
  }
  
  return c.json({ error: "Failed to delete schedule" }, 500);
});

// Get personnel absences
app.get("/api/personnel/:id/absences", async (c) => {
  const db = c.env.DB;
  const id = c.req.param("id");
  
  const result = await db.prepare("SELECT * FROM absences WHERE personnel_id = ?").bind(id).all();
  return c.json(result.results as Absence[]);
});

// Absence routes
app.post("/api/absences", zValidator("json", CreateAbsenceSchema), async (c) => {
  const db = c.env.DB;
  const data = c.req.valid("json");
  
  const result = await db.prepare(`
    INSERT INTO absences (personnel_id, weekly_schedule_id, absence_type, day_of_week, period, description, created_at, updated_at) 
    VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `).bind(
    data.personnel_id, 
    data.weekly_schedule_id, 
    data.absence_type, 
    data.day_of_week || null, 
    data.period || null, 
    data.description || null
  ).run();
  
  if (result.success) {
    const absence = await db.prepare("SELECT * FROM absences WHERE id = ?").bind(result.meta.last_row_id).first() as Absence;
    return c.json(absence, 201);
  }
  
  return c.json({ error: "Failed to create absence" }, 500);
});

app.delete("/api/absences/:id", async (c) => {
  const db = c.env.DB;
  const id = c.req.param("id");
  
  const result = await db.prepare("DELETE FROM absences WHERE id = ?").bind(id).run();
  
  if (result.success) {
    return c.json({ message: "Absence deleted successfully" });
  }
  
  return c.json({ error: "Failed to delete absence" }, 500);
});

// Export the app as the default export for Cloudflare Workers
export default app;
