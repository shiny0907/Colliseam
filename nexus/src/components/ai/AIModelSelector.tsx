"use client";

import { useState, useEffect, useRef } from "react";
import { AIModel, AIProvider, getAvailableModels, getProviders } from "@/lib/services/ai";
import { GroqModel, GROQ_MODELS } from "@/lib/services/groq";

interface AIModelSelectorProps {
  className?: string;
  onConfigChange: (config: { provider: AIProvider; model: string; temperature: number }) => void;
  defaultProvider?: AIProvider;
  defaultTemperature?: number;
}

export function AIModelSelector({
  className = "",
  onConfigChange,
  defaultProvider = "groq",
  defaultTemperature = 0.7,
}: AIModelSelectorProps) {
  const [provider, setProvider] = useState<AIProvider>(defaultProvider);
  const [temperature, setTemperature] = useState(defaultTemperature);
  const [selectedModel, setSelectedModel] = useState(provider === 'groq' ? GROQ_MODELS.chat[0].id : getAvailableModels("chat")[0].id);
  const [isOpen, setIsOpen] = useState(false);
  const [isProviderOpen, setIsProviderOpen] = useState(false);

  const modelRef = useRef<HTMLDivElement>(null);
  const providerRef = useRef<HTMLDivElement>(null);

  const PROVIDER_INFO = {
    openai: {
      name: 'OpenAI',
      description: 'Advanced language models'
    },
    groq: {
      name: 'Groq',
      description: 'Ultra-fast inference'
    },
    together: {
      name: 'Together',
      description: 'Open source models'
    }
  } as const;

  const providers = getProviders();
  const models = provider === 'groq' ? GROQ_MODELS.chat : getAvailableModels("chat");

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modelRef.current && !modelRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
      if (providerRef.current && !providerRef.current.contains(event.target as Node)) {
        setIsProviderOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const availableModels = provider === 'groq' ? GROQ_MODELS.chat : getAvailableModels("chat");
    let newModel = availableModels[0].id;
    
    // Automatically select Meta-Llama for Together
    if (provider === 'together') {
      newModel = 'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo-128K';
    }
    
    setSelectedModel(newModel);
    onConfigChange({ 
      provider, 
      model: newModel, 
      temperature 
    });
  }, [provider]);

  const handleProviderChange = (newProvider: AIProvider) => {
    setProvider(newProvider);
    setIsProviderOpen(false);
  };

  const handleModelChange = (modelId: string) => {
    const newModel = models.find((m) => m.id === modelId);
    if (newModel) {
      setSelectedModel(modelId);
      onConfigChange({ provider, model: modelId, temperature });
      setIsOpen(false);
    }
  };

  const handleTemperatureChange = (newTemperature: number) => {
    setTemperature(newTemperature);
    onConfigChange({
      provider,
      model: selectedModel,
      temperature: newTemperature,
    });
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="relative" ref={providerRef}>
        <label className="block text-sm font-medium text-white">Provider</label>
        <button
          onClick={() => {
            setIsProviderOpen(!isProviderOpen);
            setIsOpen(false);
          }}
          className="mt-1 flex w-full items-center justify-between rounded-md bg-blackLight px-3 py-2 text-sm text-white hover:bg-blackLighter-2"
        >
          <span>{PROVIDER_INFO[provider].name}</span>
          <svg
            className={`h-4 w-4 transform transition-transform duration-200 ${
              isProviderOpen ? "rotate-180" : ""
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {/* Provider Dropdown Menu with Animation */}
        <div
          className={`absolute z-10 mt-1 w-full transform overflow-hidden rounded-md bg-blackLight shadow-lg transition-all duration-200 ease-in-out ${
            isProviderOpen
              ? "visible max-h-60 translate-y-0 opacity-100"
              : "invisible max-h-0 -translate-y-2 opacity-0"
          }`}
        >
          <div className="py-1">
            {providers.map((id) => (
              <button
                key={id}
                onClick={() => handleProviderChange(id)}
                className={`w-full px-4 py-2 text-left transition-colors ${
                  id === provider
                    ? "bg-primary text-white"
                    : "text-gray-300 hover:bg-blackLighter-2"
                }`}
              >
                {PROVIDER_INFO[id].name} - {PROVIDER_INFO[id].description}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="relative" ref={modelRef}>
        <label className="block text-sm font-medium text-white">Model</label>
        <button
          onClick={() => {
            setIsOpen(!isOpen);
            setIsProviderOpen(false);
          }}
          className="mt-1 flex w-full items-center justify-between rounded-md bg-blackLight px-3 py-2 text-sm text-white hover:bg-blackLighter-2"
        >
          <span>{models.find((m) => m.id === selectedModel)?.name}</span>
          <svg
            className={`h-4 w-4 transform transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {/* Dropdown Menu with Animation */}
        <div
          className={`absolute z-10 mt-1 w-full transform overflow-hidden rounded-md bg-blackLight shadow-lg transition-all duration-200 ease-in-out ${
            isOpen
              ? "visible max-h-60 translate-y-0 opacity-100"
              : "invisible max-h-0 -translate-y-2 opacity-0"
          }`}
        >
          <div className="py-1">
            {models.map((model) => (
              <button
                key={model.id}
                onClick={() => handleModelChange(model.id)}
                className={`block w-full px-4 py-2 text-left text-sm transition-colors duration-150 ${
                  model.id === selectedModel
                    ? "bg-primary text-white"
                    : "text-gray-300 hover:bg-blackLighter-2"
                }`}
              >
                {model.name} - {model.description}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-white">
          Temperature: {temperature}
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={temperature}
          onChange={(e) => handleTemperatureChange(parseFloat(e.target.value))}
          className="w-full accent-primary"
        />
      </div>
    </div>
  );
}
