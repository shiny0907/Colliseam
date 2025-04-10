-- Kanban Board Schema

-- Table for Kanban boards
CREATE TABLE kanban_board (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  project_id INTEGER NOT NULL,
  channel_id INTEGER NOT NULL UNIQUE,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (channel_id) REFERENCES project_channels(id) ON DELETE CASCADE
);

-- Table for Kanban columns
CREATE TABLE kanban_column (
  id SERIAL PRIMARY KEY,
  board_id INTEGER NOT NULL,
  title VARCHAR(255) NOT NULL,
  position INTEGER NOT NULL,
  color VARCHAR(50) DEFAULT '#3a3a3a',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  FOREIGN KEY (board_id) REFERENCES kanban_board(id) ON DELETE CASCADE
);

-- Table for Kanban tasks
CREATE TABLE kanban_task (
  id SERIAL PRIMARY KEY,
  column_id INTEGER NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  due_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  position INTEGER NOT NULL,
  FOREIGN KEY (column_id) REFERENCES kanban_column(id) ON DELETE CASCADE
);

-- Table for Kanban tags
CREATE TABLE kanban_tag (
  id SERIAL PRIMARY KEY,
  board_id INTEGER NOT NULL,
  name VARCHAR(100) NOT NULL,
  color VARCHAR(50) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  FOREIGN KEY (board_id) REFERENCES kanban_board(id) ON DELETE CASCADE
);

-- Junction table for task-tag relationships
CREATE TABLE kanban_task_tag (
  task_id INTEGER NOT NULL,
  tag_id INTEGER NOT NULL,
  PRIMARY KEY (task_id, tag_id),
  FOREIGN KEY (task_id) REFERENCES kanban_task(id) ON DELETE CASCADE,
  FOREIGN KEY (tag_id) REFERENCES kanban_tag(id) ON DELETE CASCADE
);

-- Junction table for task-user assignments
CREATE TABLE kanban_task_assignee (
  task_id INTEGER NOT NULL,
  user_id UUID NOT NULL,
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (task_id, user_id),
  FOREIGN KEY (task_id) REFERENCES kanban_task(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Table for task attachments (images, files)
CREATE TABLE kanban_task_attachment (
  id SERIAL PRIMARY KEY,
  task_id INTEGER NOT NULL,
  file_path TEXT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_type VARCHAR(100) NOT NULL,
  file_size INTEGER NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  uploaded_by UUID NOT NULL,
  FOREIGN KEY (task_id) REFERENCES kanban_task(id) ON DELETE CASCADE,
  FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE CASCADE
);

-- Table for task checklist items
CREATE TABLE kanban_task_checklist_item (
  id SERIAL PRIMARY KEY,
  task_id INTEGER NOT NULL,
  text TEXT NOT NULL,
  is_completed BOOLEAN DEFAULT FALSE,
  position INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  FOREIGN KEY (task_id) REFERENCES kanban_task(id) ON DELETE CASCADE
);

-- Indexes for better performance
CREATE INDEX idx_kanban_column_board_id ON kanban_column(board_id);
CREATE INDEX idx_kanban_task_column_id ON kanban_task(column_id);
CREATE INDEX idx_kanban_tag_board_id ON kanban_tag(board_id);
CREATE INDEX idx_kanban_task_tag_task_id ON kanban_task_tag(task_id);
CREATE INDEX idx_kanban_task_tag_tag_id ON kanban_task_tag(tag_id);
CREATE INDEX idx_kanban_task_assignee_task_id ON kanban_task_assignee(task_id);
CREATE INDEX idx_kanban_task_assignee_user_id ON kanban_task_assignee(user_id);
CREATE INDEX idx_kanban_task_attachment_task_id ON kanban_task_attachment(task_id);
CREATE INDEX idx_kanban_task_checklist_item_task_id ON kanban_task_checklist_item(task_id);

-- Triggers for updating the updated_at timestamp
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_kanban_board_timestamp
BEFORE UPDATE ON kanban_board
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_kanban_column_timestamp
BEFORE UPDATE ON kanban_column
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_kanban_task_timestamp
BEFORE UPDATE ON kanban_task
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_kanban_task_checklist_item_timestamp
BEFORE UPDATE ON kanban_task_checklist_item
FOR EACH ROW EXECUTE FUNCTION update_timestamp();
