export type AndroidScreen = 
  | 'splash'
  | 'welcome'
  | 'login'
  | 'register'
  | 'home'
  | 'create_room'
  | 'join_room'
  | 'room';

export interface ProjectFile {
  path: string;
  name: string;
  type: 'kt' | 'gradle' | 'xml' | 'toml' | 'folder';
  category: 'presentation' | 'domain' | 'data' | 'navigation' | 'service' | 'webrtc' | 'ui' | 'config' | 'network' | 'util';
  content: string;
}

export interface ChatMsg {
  id: string;
  sender: string;
  text: string;
  isSystem?: boolean;
}
