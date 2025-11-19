/**
 * Type definitions for MCP Module Manager
 */

export interface MCPModuleConfig {
  id: string;
  name: string;
  type: 'weather' | 'financial' | 'lunar' | 'energy' | 'custom';
  endpoint: string;
  apiKey?: string;
  updateInterval: number;
}

export interface MCPModule {
  id: string;
  name: string;
  status: 'active' | 'inactive' | 'error';
  lastUpdate: number;
}

export interface MCPModuleManager {
  // Register new MCP data source
  registerModule(config: MCPModuleConfig): Promise<void>;
  
  // Fetch data from MCP module
  fetchData(moduleId: string, params: any): Promise<any>;
  
  // Subscribe to real-time updates
  subscribe(
    moduleId: string, 
    callback: (data: any) => void
  ): () => void;
  
  // List available modules
  listModules(): MCPModule[];
}
