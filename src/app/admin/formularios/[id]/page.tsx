'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  DocumentTextIcon, 
  PlusIcon, 
  XMarkIcon, 
  ArrowsUpDownIcon,
  TrashIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

// Tipos para o formulário
interface FormField {
  id: string;
  label: string;
  fieldType: string;
  placeholder: string;
  helpText: string;
  isRequired: boolean;
  options: string;
  order: number;
}

interface FormData {
  id?: string;
  title: string;
  description: string;
  slug: string;
  isActive: boolean;
  fields: FormField[];
}

// Tipo de campo disponível
const fieldTypes = [
  { value: 'TEXT', label: 'Texto Curto' },
  { value: 'TEXTAREA', label: 'Texto Longo' },
  { value: 'EMAIL', label: 'E-mail' },
  { value: 'PHONE', label: 'Telefone' },
  { value: 'CPF', label: 'CPF' },
  { value: 'CNPJ', label: 'CNPJ' },
  { value: 'DATE', label: 'Data' },
  { value: 'NUMBER', label: 'Número' },
  { value: 'SELECT', label: 'Lista de Opções' },
  { value: 'CHECKBOX', label: 'Caixa de Seleção' },
  { value: 'RADIO', label: 'Múltipla Escolha' },
  { value: 'FILE', label: 'Upload de Arquivo' },
];

// Item arrastável para ordenação de campos
const DraggableFieldItem = ({ 
  field, 
  index, 
  moveField, 
  handleEditField, 
  handleRemoveField 
}: { 
  field: FormField; 
  index: number; 
  moveField: (dragIndex: number, hoverIndex: number) => void; 
  handleEditField: (id: string, data: Partial<FormField>) => void; 
  handleRemoveField: (id: string) => void; 
}) => {
  const [{ isDragging }, drag] = useDrag({
    type: 'FIELD',
    item: { index },
    collect: monitor => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: 'FIELD',
    hover: (item: { index: number }, monitor) => {
      if (!drag) {
        return;
      }
      const dragIndex = item.index;
      const hoverIndex = index;

      // Não troque items com eles mesmos
      if (dragIndex === hoverIndex) {
        return;
      }

      moveField(dragIndex, hoverIndex);
      
      // Atualiza o índice do item arrastado
      item.index = hoverIndex;
    },
  });

  return (
    <div 
      ref={node => drag(drop(node))} 
      className={`bg-white border border-gray-200 rounded-md p-4 mb-4 ${isDragging ? 'opacity-50' : ''}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center">
          <ArrowsUpDownIcon className="h-5 w-5 text-gray-400 mr-2 cursor-move" />
          <h3 className="text-md font-medium text-gray-900">{field.label || 'Novo Campo'}</h3>
        </div>
        <div className="flex space-x-2">
          <button
            type="button"
            onClick={() => handleRemoveField(field.id)}
            className="text-red-500 hover:text-red-700"
          >
            <TrashIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Nome do Campo</label>
          <input
            type="text"
            value={field.label}
            onChange={e => handleEditField(field.id, { label: e.target.value })}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            placeholder="Ex: Nome Completo"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Tipo de Campo</label>
          <select
            value={field.fieldType}
            onChange={e => handleEditField(field.id, { fieldType: e.target.value })}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          >
            {fieldTypes.map(type => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Placeholder (Texto de exemplo)</label>
          <input
            type="text"
            value={field.placeholder || ''}
            onChange={e => handleEditField(field.id, { placeholder: e.target.value })}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            placeholder="Ex: Digite seu nome completo"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Texto de Ajuda</label>
          <input
            type="text"
            value={field.helpText || ''}
            onChange={e => handleEditField(field.id, { helpText: e.target.value })}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            placeholder="Ex: Insira seu nome como está no documento"
          />
        </div>

        {(field.fieldType === 'SELECT' || field.fieldType === 'RADIO' || field.fieldType === 'CHECKBOX') && (
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Opções (separadas por vírgula)</label>
            <input
              type="text"
              value={field.options || ''}
              onChange={e => handleEditField(field.id, { options: e.target.value })}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="Ex: Opção 1, Opção 2, Opção 3"
            />
            <p className="mt-1 text-sm text-gray-500">Digite as opções separadas por vírgula</p>
          </div>
        )}

        <div className="md:col-span-2">
          <div className="flex items-center">
            <input
              type="checkbox"
              id={`required-${field.id}`}
              checked={field.isRequired}
              onChange={e => handleEditField(field.id, { isRequired: e.target.checked })}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor={`required-${field.id}`} className="ml-2 block text-sm text-gray-900">
              Campo obrigatório
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function FormularioEditor({ params }: { params?: { id: string } }) {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    slug: '',
    isActive: true,
    fields: []
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formId, setFormId] = useState<string | null>(null);

  // Efeito para carregar o formulário existente se estiver editando
  useEffect(() => {
    if (params?.id) {
      setIsEditing(true);
      setFormId(params.id);
      loadForm(params.id);
    }
  }, [params]);

  // Função para carregar os dados de um formulário existente
  const loadForm = async (id: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('admin-token');
      
      if (!token) {
        setError('Autenticação necessária');
        setIsLoading(false);
        return;
      }
      
      const response = await fetch(`/api/admin/forms/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Erro ao carregar formulário');
      }
      
      const data = await response.json();
      setFormData(data.form);
    } catch (error: any) {
      console.error('Erro ao carregar formulário:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Função para adicionar um novo campo ao formulário
  const handleAddField = () => {
    const newId = 'new-' + Date.now();
    const newField: FormField = {
      id: newId,
      label: '',
      fieldType: 'TEXT',
      placeholder: '',
      helpText: '',
      isRequired: true,
      options: '',
      order: formData.fields.length
    };
    
    setFormData(prev => ({
      ...prev,
      fields: [...prev.fields, newField]
    }));
  };

  // Função para editar um campo existente
  const handleEditField = (id: string, data: Partial<FormField>) => {
    setFormData(prev => ({
      ...prev,
      fields: prev.fields.map(field => 
        field.id === id ? { ...field, ...data } : field
      )
    }));
  };

  // Função para remover um campo
  const handleRemoveField = (id: string) => {
    setFormData(prev => ({
      ...prev,
      fields: prev.fields.filter(field => field.id !== id)
    }));
  };

  // Função para mover campos (drag and drop)
  const moveField = (dragIndex: number, hoverIndex: number) => {
    const dragField = formData.fields[dragIndex];
    
    setFormData(prev => {
      const newFields = [...prev.fields];
      newFields.splice(dragIndex, 1);
      newFields.splice(hoverIndex, 0, dragField);
      
      // Atualizar a ordem de todos os campos
      return {
        ...prev,
        fields: newFields.map((field, index) => ({
          ...field,
          order: index
        }))
      };
    });
  };

  // Função para lidar com mudanças nos campos do formulário principal
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    // Se for o campo de título, gerar um slug automaticamente
    if (name === 'title' && !isEditing) {
      const slug = value
        .toLowerCase()
        .replace(/[^\w\s]/gi, '')
        .replace(/\s+/g, '-');
      
      setFormData(prev => ({
        ...prev,
        [name]: value,
        slug
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  // Função para salvar o formulário
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validação básica
    if (!formData.title.trim()) {
      setError('O título do formulário é obrigatório');
      return;
    }
    
    if (!formData.slug.trim()) {
      setError('A URL amigável é obrigatória');
      return;
    }
    
    if (formData.fields.length === 0) {
      setError('Adicione pelo menos um campo ao formulário');
      return;
    }
    
    // Validar campos
    for (const field of formData.fields) {
      if (!field.label.trim()) {
        setError('Todos os campos precisam ter um nome');
        return;
      }
      
      if ((field.fieldType === 'SELECT' || field.fieldType === 'RADIO' || field.fieldType === 'CHECKBOX') && !field.options.trim()) {
        setError(`O campo "${field.label}" precisa ter opções definidas`);
        return;
      }
    }
    
    setIsSaving(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('admin-token');
      
      if (!token) {
        setError('Autenticação necessária');
        setIsSaving(false);
        return;
      }
      
      const url = isEditing 
        ? `/api/admin/forms/${formId}` 
        : '/api/admin/forms';
      
      const method = isEditing ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erro ao salvar formulário');
      }
      
      const data = await response.json();
      
      // Redirecionar para a página de listagem
      router.push('/admin/formularios');
    } catch (error: any) {
      console.error('Erro ao salvar formulário:', error);
      setError(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center px-4 py-2 font-semibold leading-6 text-sm text-gray-500">
          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Carregando formulário...
        </div>
      </div>
    );
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="space-y-8">
        <div className="flex items-center space-x-3">
          <DocumentTextIcon className="h-8 w-8 text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditing ? 'Editar Formulário' : 'Novo Formulário'}
          </h1>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Informações Básicas</h2>
            
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                  Título do Formulário
                </label>
                <input
                  type="text"
                  name="title"
                  id="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Ex: Cadastro de Excursões"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                  Descrição
                </label>
                <textarea
                  name="description"
                  id="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Ex: Preencha os dados para cadastrar sua excursão para o evento"
                />
              </div>

              <div>
                <label htmlFor="slug" className="block text-sm font-medium text-gray-700">
                  URL Amigável
                </label>
                <div className="mt-1 flex rounded-md shadow-sm">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 sm:text-sm">
                    /f/
                  </span>
                  <input
                    type="text"
                    name="slug"
                    id="slug"
                    value={formData.slug}
                    onChange={handleInputChange}
                    required
                    className="flex-1 block w-full rounded-none rounded-r-md border border-gray-300 py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="excursoes"
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Use apenas letras, números e hífens. Sem espaços ou caracteres especiais.
                </p>
              </div>

              <div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isActive"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={e => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="isActive" className="ml-2 block text-sm text-gray-900">
                    Formulário ativo para receber respostas
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 mt-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-medium text-gray-900">Campos do Formulário</h2>
              <button
                type="button"
                onClick={handleAddField}
                className="bg-blue-600 text-white px-3 py-1.5 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm flex items-center"
              >
                <PlusIcon className="h-4 w-4 mr-1" />
                Adicionar Campo
              </button>
            </div>

            {formData.fields.length === 0 ? (
              <div className="bg-gray-50 p-6 text-center rounded-md border border-gray-200">
                <InformationCircleIcon className="mx-auto h-12 w-12 text-gray-300" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum campo adicionado</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Comece adicionando campos ao seu formulário.
                </p>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={handleAddField}
                    className="inline-flex items-center px-3 py-2 border border-transparent shadow-sm text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    <PlusIcon className="-ml-0.5 mr-2 h-4 w-4" />
                    Adicionar Primeiro Campo
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {formData.fields.map((field, index) => (
                  <DraggableFieldItem
                    key={field.id}
                    field={field}
                    index={index}
                    moveField={moveField}
                    handleEditField={handleEditField}
                    handleRemoveField={handleRemoveField}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="mt-8 flex justify-end">
            <button
              type="button"
              onClick={() => router.push('/admin/formularios')}
              className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 mr-3"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Salvando...
                </>
              ) : (
                'Salvar Formulário'
              )}
            </button>
          </div>
        </form>
      </div>
    </DndProvider>
  );
}
