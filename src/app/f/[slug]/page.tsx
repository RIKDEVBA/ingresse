'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { DocumentTextIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

interface FormField {
  id: string;
  label: string;
  fieldType: string;
  placeholder: string;
  helpText: string;
  isRequired: boolean;
  options: string[];
  order: number;
}

interface FormData {
  id: string;
  title: string;
  description: string;
  fields: FormField[];
}

export default function FormularioPublico({ params }: { params: { slug: string } }) {
  const router = useRouter();
  const [form, setForm] = useState<FormData | null>(null);
  const [formValues, setFormValues] = useState<{ [key: string]: any }>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});

  // Carregar o formulário
  useEffect(() => {
    const fetchForm = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Acessar params apenas uma vez e guardar em uma variável
        // para evitar o erro de parâmetros assíncronos
        const formSlug = params?.slug;
        if (!formSlug) {
          throw new Error('Parâmetro de slug não encontrado');
        }
        
        const response = await fetch(`/api/forms/${formSlug}`);
        
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Formulário não encontrado ou inativo.');
          }
          throw new Error('Erro ao carregar o formulário. Tente novamente mais tarde.');
        }
        
        const data = await response.json();
        setForm(data.form);
        
        // Inicializar valores do formulário
        const initialValues: { [key: string]: any } = {};
        data.form.fields.forEach((field: FormField) => {
          initialValues[field.id] = '';
        });
        setFormValues(initialValues);
        
      } catch (error: any) {
        console.error('Erro ao carregar formulário:', error);
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchForm();
  }, [params]);

  // Função para tratar mudanças nos campos
  const handleInputChange = (fieldId: string, value: any) => {
    setFormValues(prev => ({
      ...prev,
      [fieldId]: value
    }));
    
    // Limpar erro ao editar campo
    if (fieldErrors[fieldId]) {
      setFieldErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[fieldId];
        return newErrors;
      });
    }
  };

  // Função para enviar o formulário
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validar campos
    const errors: { [key: string]: string } = {};
    let hasError = false;
    
    form?.fields.forEach(field => {
      if (field.isRequired && (!formValues[field.id] || formValues[field.id].trim() === '')) {
        errors[field.id] = 'Este campo é obrigatório';
        hasError = true;
      }
      
      // Validações adicionais por tipo de campo
      if (formValues[field.id]) {
        if (field.fieldType === 'EMAIL' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formValues[field.id])) {
          errors[field.id] = 'Email inválido';
          hasError = true;
        }
        
        if (field.fieldType === 'CPF' && !/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(formValues[field.id])) {
          errors[field.id] = 'CPF inválido. Use o formato xxx.xxx.xxx-xx';
          hasError = true;
        }
        
        if (field.fieldType === 'PHONE' && !/^\(\d{2}\)\s\d{4,5}-\d{4}$/.test(formValues[field.id])) {
          errors[field.id] = 'Telefone inválido. Use o formato (xx) xxxxx-xxxx';
          hasError = true;
        }
      }
    });
    
    if (hasError) {
      setFieldErrors(errors);
      return;
    }
    
    // Enviar dados
    setIsSubmitting(true);
    setError(null);
    
    try {
      // Acessar params apenas uma vez e guardar em uma variável
      const formSlug = params?.slug;
      if (!formSlug) {
        throw new Error('Parâmetro de slug não encontrado');
      }
      
      const response = await fetch(`/api/forms/${formSlug}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formValues)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erro ao enviar formulário');
      }
      
      // Sucesso
      setSuccess(true);
      window.scrollTo(0, 0);
      
    } catch (error: any) {
      console.error('Erro ao enviar formulário:', error);
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Componente para renderizar cada tipo de campo
  const renderField = (field: FormField) => {
    const { id, label, fieldType, placeholder, helpText, isRequired, options } = field;
    const error = fieldErrors[id];
    
    switch (fieldType) {
      case 'TEXT':
      case 'EMAIL':
      case 'CPF':
      case 'CNPJ':
        return (
          <div>
            <label htmlFor={id} className="block text-sm font-medium text-gray-900">
              {label}
              {isRequired && <span className="text-red-500 ml-1">*</span>}
            </label>
            <input
              type="text"
              id={id}
              name={id}
              value={formValues[id] || ''}
              onChange={(e) => {
                let value = e.target.value;
                if (fieldType === 'CPF') {
                  // Remove tudo que não é número
                  value = value.replace(/\D/g, '');
                  // Aplica a máscara de CPF (xxx.xxx.xxx-xx)
                  if (value.length <= 11) {
                    value = value.replace(/(\d{3})(\d)/, '$1.$2');
                    value = value.replace(/(\d{3})(\d)/, '$1.$2');
                    value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
                  }
                }
                handleInputChange(id, value);
              }}
              placeholder={placeholder}
              className={`mt-1 block w-full rounded-md border ${error ? 'border-red-300' : 'border-gray-300'} shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-base text-gray-900 placeholder-gray-500`}
            />
            {helpText && <p className="mt-1 text-xs text-gray-500">{helpText}</p>}
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
          </div>
        );
        
      case 'TEXTAREA':
        return (
          <div>
            <label htmlFor={id} className="block text-sm font-medium text-gray-700">
              {label}
              {isRequired && <span className="text-red-500 ml-1">*</span>}
            </label>
            <textarea
              id={id}
              name={id}
              value={formValues[id] || ''}
              onChange={(e) => handleInputChange(id, e.target.value)}
              placeholder={placeholder}
              rows={4}
              className={`mt-1 block w-full rounded-md border ${error ? 'border-red-300' : 'border-gray-300'} shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-base text-gray-900 placeholder-gray-500`}
            />
            {helpText && <p className="mt-1 text-xs text-gray-500">{helpText}</p>}
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
          </div>
        );
        
      case 'PHONE':
        return (
          <div>
            <label htmlFor={id} className="block text-sm font-medium text-gray-700">
              {label}
              {isRequired && <span className="text-red-500 ml-1">*</span>}
            </label>
            <input
              type="tel"
              id={id}
              name={id}
              value={formValues[id] || ''}
              onChange={(e) => handleInputChange(id, e.target.value)}
              placeholder={placeholder || '(99) 99999-9999'}
              className={`mt-1 block w-full rounded-md border ${error ? 'border-red-300' : 'border-gray-300'} shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
            />
            {helpText && <p className="mt-1 text-xs text-gray-500">{helpText}</p>}
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
          </div>
        );
        
      case 'DATE':
        return (
          <div>
            <label htmlFor={id} className="block text-sm font-medium text-gray-700">
              {label}
              {isRequired && <span className="text-red-500 ml-1">*</span>}
            </label>
            <input
              type="date"
              id={id}
              name={id}
              value={formValues[id] || ''}
              onChange={(e) => handleInputChange(id, e.target.value)}
              className={`mt-1 block w-full rounded-md border ${error ? 'border-red-300' : 'border-gray-300'} shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
            />
            {helpText && <p className="mt-1 text-xs text-gray-500">{helpText}</p>}
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
          </div>
        );
        
      case 'NUMBER':
        return (
          <div>
            <label htmlFor={id} className="block text-sm font-medium text-gray-700">
              {label}
              {isRequired && <span className="text-red-500 ml-1">*</span>}
            </label>
            <input
              type="number"
              id={id}
              name={id}
              value={formValues[id] || ''}
              onChange={(e) => handleInputChange(id, e.target.value)}
              placeholder={placeholder}
              className={`mt-1 block w-full rounded-md border ${error ? 'border-red-300' : 'border-gray-300'} shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
            />
            {helpText && <p className="mt-1 text-xs text-gray-500">{helpText}</p>}
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
          </div>
        );
        
      case 'SELECT':
        return (
          <div>
            <label htmlFor={id} className="block text-sm font-medium text-gray-700">
              {label}
              {isRequired && <span className="text-red-500 ml-1">*</span>}
            </label>
            <select
              id={id}
              name={id}
              value={formValues[id] || ''}
              onChange={(e) => handleInputChange(id, e.target.value)}
              className={`mt-1 block w-full rounded-md border ${error ? 'border-red-300' : 'border-gray-300'} shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-base text-gray-900 placeholder-gray-500`}
            >
              <option value="">Selecione uma opção</option>
              {options.map((option, index) => (
                <option key={`${id}-option-${index}`} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {helpText && <p className="mt-1 text-xs text-gray-500">{helpText}</p>}
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
          </div>
        );
        
      case 'RADIO':
        return (
          <div>
            <span className="block text-sm font-medium text-gray-700">
              {label}
              {isRequired && <span className="text-red-500 ml-1">*</span>}
            </span>
            <div className="mt-2 space-y-2">
              {options.map((option, index) => (
                <div key={`${id}-option-${index}`} className="flex items-center">
                  <input
                    type="radio"
                    id={`${id}-${index}`}
                    name={id}
                    value={option}
                    checked={formValues[id] === option}
                    onChange={() => handleInputChange(id, option)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <label htmlFor={`${id}-${index}`} className="ml-2 block text-sm text-gray-700">
                    {option}
                  </label>
                </div>
              ))}
            </div>
            {helpText && <p className="mt-1 text-xs text-gray-500">{helpText}</p>}
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
          </div>
        );
        
      case 'CHECKBOX':
        return (
          <div>
            <span className="block text-sm font-medium text-gray-700">
              {label}
              {isRequired && <span className="text-red-500 ml-1">*</span>}
            </span>
            <div className="mt-2 space-y-2">
              {options.map((option, index) => (
                <div key={`${id}-option-${index}`} className="flex items-center">
                  <input
                    type="checkbox"
                    id={`${id}-${index}`}
                    name={`${id}-${index}`}
                    value={option}
                    checked={
                      Array.isArray(formValues[id])
                        ? formValues[id].includes(option)
                        : false
                    }
                    onChange={(e) => {
                      const currentValues = Array.isArray(formValues[id])
                        ? [...formValues[id]]
                        : [];
                      
                      if (e.target.checked) {
                        handleInputChange(id, [...currentValues, option]);
                      } else {
                        handleInputChange(
                          id,
                          currentValues.filter((v) => v !== option)
                        );
                      }
                    }}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor={`${id}-${index}`} className="ml-2 block text-sm text-gray-700">
                    {option}
                  </label>
                </div>
              ))}
            </div>
            {helpText && <p className="mt-1 text-xs text-gray-500">{helpText}</p>}
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
          </div>
        );
        
      case 'FILE':
        return (
          <div>
            <label htmlFor={id} className="block text-sm font-medium text-gray-700">
              {label}
              {isRequired && <span className="text-red-500 ml-1">*</span>}
            </label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
              <div className="space-y-1 text-center">
                <svg
                  className="mx-auto h-12 w-12 text-gray-400"
                  stroke="currentColor"
                  fill="none"
                  viewBox="0 0 48 48"
                  aria-hidden="true"
                >
                  <path
                    d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div className="flex text-sm text-gray-600">
                  <label
                    htmlFor={id}
                    className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
                  >
                    <span>Selecionar arquivo</span>
                    <input
                      id={id}
                      name={id}
                      type="file"
                      className="sr-only"
                      onChange={(e) => {
                        if (e.target.files && e.target.files.length > 0) {
                          handleInputChange(id, e.target.files[0]);
                        }
                      }}
                    />
                  </label>
                  <p className="pl-1">ou arraste e solte</p>
                </div>
                <p className="text-xs text-gray-500">
                  {formValues[id]?.name || "Nenhum arquivo selecionado"}
                </p>
              </div>
            </div>
            {helpText && <p className="mt-1 text-xs text-gray-500">{helpText}</p>}
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
          </div>
        );
        
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="text-center">
          <div className="inline-flex items-center px-4 py-2 font-semibold leading-6 text-sm text-gray-500">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Carregando formulário...
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="text-center">
          <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto" />
          <h2 className="mt-2 text-lg font-medium text-gray-900">Erro ao carregar formulário</h2>
          <p className="mt-1 text-sm text-gray-500">{error}</p>
          <div className="mt-6">
            <button
              onClick={() => router.push('/')}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Voltar para a página inicial
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <CheckCircleIcon className="h-16 w-16 text-green-500 mx-auto" />
          <h2 className="mt-4 text-2xl font-bold text-gray-900">Formulário enviado com sucesso!</h2>
          <p className="mt-2 text-gray-600">
            Obrigado por preencher nosso formulário. Sua resposta foi registrada.
          </p>
          <div className="mt-8">
            <button
              onClick={() => router.push('/')}
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Voltar para a página inicial
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-6 flex justify-center">
        <Image
          src="/images/logo-simbolo.png"
          alt="Logo"
          width={80}
          height={80}
          className="h-16 w-auto"
        />
      </div>
      
      {form && (
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900 text-center mb-2">
            {form.title}
          </h1>
          
          {form.description && (
            <p className="text-gray-600 text-center mb-8">
              {form.description}
            </p>
          )}
          
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {form.fields.map((field) => (
              <div key={field.id}>
                {renderField(field)}
              </div>
            ))}
            
            <div className="flex justify-end mt-8">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Enviando...
                  </>
                ) : (
                  'Enviar Resposta'
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
