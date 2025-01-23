import { CompletionConfig } from './providers/base';

export interface SystemPromptConfig {
  feature?: string;
  userPreferences?: Record<string, any>;
}

const featureContextMap: Record<string, string> = {
  home: `You are in the Home section of Nexus, where users can:
- View their personalized feed and updates
- Access quick actions and recent activities
- Get recommendations and insights`,
  
  explore: `You are in the Explore section of Nexus, where users can:
- Discover new projects and collaborators
- Browse trending topics and discussions
- Find inspiration and resources`,
  
  projects: `You are in the Projects section of Nexus, where users can:
- Create and manage development projects
- Access project-specific tools and resources
- Collaborate with team members
- Track project progress and milestones`,
  
  messages: `You are in the Messages section of Nexus, where users can:
- Communicate with team members and collaborators
- Share code snippets and resources
- Discuss project details and updates
- Get real-time notifications`,
  
  tools: `You are in the Tools section of Nexus, where users can:
- Access AI-powered development tools
- Use code generation and analysis features
- Leverage productivity enhancements
- Configure workspace settings`,

  default: `You are in the Nexus platform, a powerful AI-driven development environment`
};

export function getFeatureContext(feature?: string): string {
  if (!feature) return featureContextMap.default;
  
  // Convert feature to lowercase and remove any special characters
  const normalizedFeature = feature.toLowerCase().replace(/[^a-z]/g, '');
  
  return featureContextMap[normalizedFeature] || featureContextMap.default;
}

export function generateSystemPrompt(config: SystemPromptConfig): string {
  const featureContext = getFeatureContext(config.feature);
  
  return `${featureContext}

Key Platform Features:
- AI-powered code assistance and generation
- Project management and organization
- Development tools and utilities
- Customizable workspace environment
- Integrated AI chat interface
- Real-time collaboration tools

Current Context:
${config.feature ? `- Active Feature: ${config.feature}` : ''}
${config.userPreferences ? `- User Preferences: ${JSON.stringify(config.userPreferences)}` : ''}

Please provide responses that:
1. Are specific to the current feature and context
2. Reference relevant Nexus capabilities
3. Follow platform-specific terminology
4. Consider user preferences and history
5. Maintain consistency with Nexus platform's AI-first approach`;
}

export function enhanceUserPrompt(prompt: string, context?: CompletionConfig['context']): string {
  if (!context) return prompt;
  
  const contextualInfo = [
    context.feature && `[Current Feature: ${context.feature}]`,
    context.history?.length && `[Previous Context: ${context.history.join(', ')}]`,
  ].filter(Boolean).join('\n');

  return contextualInfo ? `${contextualInfo}\n\n${prompt}` : prompt;
}
