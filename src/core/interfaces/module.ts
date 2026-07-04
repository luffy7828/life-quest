// Module system interface for extensible architecture

export interface IModuleWidget {
  id: string;
  name: string;
  description: string;
  component: React.ComponentType;
  defaultSize?: 'small' | 'medium' | 'large';
  defaultPosition?: { x: number; y: number };
  minSizes?: { width: number; height: number };
}

export interface IModuleRoute {
  path: string;
  component: React.ComponentType;
  name: string;
  icon?: string;
  showInNav?: boolean;
  requireAuth?: boolean;
}

export interface DomainTypeDefinition {
  id: string;
  name: string;
  defaultIcon: string;
  defaultColor: string;
  description: string;
  defaultSkills: string[];
  mentorTemplate: string;
}

export interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  icon: string;
  category: string;
  autoUnlock: boolean;
  checkCondition?: (context: unknown) => boolean;
}

export interface ILifeQuestModule {
  moduleId: string;
  moduleName: string;
  version: string;
  description: string;

  initialize(): void;
  onReady?(): void;
  onUnmount?(): void;

  registerRoutes?(): IModuleRoute[];
  getWidgets?(): IModuleWidget[];
  getDomainTypes?(): DomainTypeDefinition[];
  getAchievementDefinitions?(): AchievementDefinition[];
}

export interface IModuleRegistry {
  registerModule(module: ILifeQuestModule): void;
  unregisterModule(moduleId: string): void;
  getModule(moduleId: string): ILifeQuestModule | undefined;
  getAllModules(): ILifeQuestModule[];
  getRoutes(): IModuleRoute[];
  getWidgets(): IModuleWidget[];
}
