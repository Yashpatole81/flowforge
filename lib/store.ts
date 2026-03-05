import { create } from 'zustand';
import {
    Node,
    Edge,
    addEdge,
    applyNodeChanges,
    applyEdgeChanges,
    NodeChange,
    EdgeChange,
    Connection,
} from '@xyflow/react';

// --- IR types (simplified mirror for frontend) ---

export type FlowNodeType =
    | 'startNode'
    | 'apiEndpointNode'
    | 'authCheckNode'
    | 'decisionNode'
    | 'dbOperationNode'
    | 'responseNode'
    | 'errorNode'
    | 'endNode';

export interface NodeConfig {
    [key: string]: unknown;
}

export interface FlowNodeData extends Record<string, unknown> {
    label: string;
    nodeType: FlowNodeType;
    config: NodeConfig;
}

export type FlowNode = Node<FlowNodeData>;

// --- Schema Designer types ---

export type FieldType = 'string' | 'number' | 'boolean' | 'date' | 'json' | 'uuid';
export type RelationType = 'one-to-one' | 'one-to-many' | 'many-to-many';

export interface SchemaField {
    id: string;
    name: string;
    type: FieldType;
    isPrimaryKey: boolean;
    isRequired: boolean;
    isUnique: boolean;
    defaultValue?: string;
}

export interface SchemaRelation {
    id: string;
    fromTable: string;
    toTable: string;
    type: RelationType;
    foreignKey: string;
}

export interface SchemaTable {
    id: string;
    name: string;
    fields: SchemaField[];
    relations: SchemaRelation[];
}

// --- Project types ---

export interface ProjectMeta {
    name: string;
    backend: 'nestjs';
    language: 'typescript';
    apiMethod: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    apiPath: string;
    authRequired: boolean;
    authRoles: string[];
}

// --- Store ---

interface FlowForgeState {
    // Project
    projectMeta: ProjectMeta;
    setProjectMeta: (meta: Partial<ProjectMeta>) => void;

    // Flow Editor
    nodes: FlowNode[];
    edges: Edge[];
    selectedNodeId: string | null;
    onNodesChange: (changes: NodeChange[]) => void;
    onEdgesChange: (changes: EdgeChange[]) => void;
    onConnect: (connection: Connection) => void;
    addNode: (type: FlowNodeType, position: { x: number; y: number }) => void;
    updateNodeConfig: (nodeId: string, config: Partial<NodeConfig>) => void;
    setSelectedNode: (nodeId: string | null) => void;
    deleteNode: (nodeId: string) => void;

    // Schema Designer
    schemaTables: SchemaTable[];
    addTable: (name: string) => void;
    deleteTable: (tableId: string) => void;
    updateTableName: (tableId: string, name: string) => void;
    addField: (tableId: string) => void;
    updateField: (tableId: string, fieldId: string, updates: Partial<SchemaField>) => void;
    deleteField: (tableId: string, fieldId: string) => void;
    addRelation: (relation: Omit<SchemaRelation, 'id'>) => void;
    deleteRelation: (tableId: string, relationId: string) => void;

    // Generation
    validationErrors: string[];
    generatedFiles: Record<string, string> | null;
    isGenerating: boolean;
    setValidationErrors: (errors: string[]) => void;
    setGeneratedFiles: (files: Record<string, string> | null) => void;
    setIsGenerating: (val: boolean) => void;
}

let nodeIdCounter = 1;
function newId() {
    return `node-${nodeIdCounter++}`;
}

const NODE_LABELS: Record<FlowNodeType, string> = {
    startNode: 'Start',
    apiEndpointNode: 'API Endpoint',
    authCheckNode: 'Auth Check',
    decisionNode: 'Decision',
    dbOperationNode: 'DB Operation',
    responseNode: 'Response',
    errorNode: 'Error',
    endNode: 'End',
};

export const useFlowForgeStore = create<FlowForgeState>((set) => ({
    // Project
    projectMeta: {
        name: 'MyService',
        backend: 'nestjs',
        language: 'typescript',
        apiMethod: 'POST',
        apiPath: '/api/resource',
        authRequired: false,
        authRoles: [],
    },
    setProjectMeta: (meta) =>
        set((s) => ({ projectMeta: { ...s.projectMeta, ...meta } })),

    // Flow Editor
    nodes: [
        {
            id: 'start-1',
            type: 'startNode',
            position: { x: 250, y: 50 },
            data: { label: 'Start', nodeType: 'startNode', config: {} },
        },
    ],
    edges: [],
    selectedNodeId: null,

    onNodesChange: (changes) =>
        set((s) => ({ nodes: applyNodeChanges(changes, s.nodes) as FlowNode[] })),
    onEdgesChange: (changes) =>
        set((s) => ({ edges: applyEdgeChanges(changes, s.edges) })),
    onConnect: (connection) =>
        set((s) => ({ edges: addEdge({ ...connection, animated: true }, s.edges) })),

    addNode: (type, position) =>
        set((s) => ({
            nodes: [
                ...s.nodes,
                {
                    id: newId(),
                    type,
                    position,
                    data: { label: NODE_LABELS[type], nodeType: type, config: {} },
                },
            ],
        })),

    updateNodeConfig: (nodeId, config) =>
        set((s) => ({
            nodes: s.nodes.map((n) =>
                n.id === nodeId
                    ? { ...n, data: { ...n.data, config: { ...n.data.config, ...config } } }
                    : n,
            ),
        })),

    setSelectedNode: (nodeId) => set({ selectedNodeId: nodeId }),

    deleteNode: (nodeId) =>
        set((s) => ({
            nodes: s.nodes.filter((n) => n.id !== nodeId),
            edges: s.edges.filter(
                (e) => e.source !== nodeId && e.target !== nodeId,
            ),
            selectedNodeId: s.selectedNodeId === nodeId ? null : s.selectedNodeId,
        })),

    // Schema Designer
    schemaTables: [],

    addTable: (name) =>
        set((s) => ({
            schemaTables: [
                ...s.schemaTables,
                {
                    id: `table-${Date.now()}`,
                    name,
                    fields: [
                        {
                            id: `field-${Date.now()}`,
                            name: 'id',
                            type: 'uuid',
                            isPrimaryKey: true,
                            isRequired: true,
                            isUnique: true,
                        },
                    ],
                    relations: [],
                },
            ],
        })),

    deleteTable: (tableId) =>
        set((s) => ({ schemaTables: s.schemaTables.filter((t) => t.id !== tableId) })),

    updateTableName: (tableId, name) =>
        set((s) => ({
            schemaTables: s.schemaTables.map((t) =>
                t.id === tableId ? { ...t, name } : t,
            ),
        })),

    addField: (tableId) =>
        set((s) => ({
            schemaTables: s.schemaTables.map((t) =>
                t.id === tableId
                    ? {
                        ...t,
                        fields: [
                            ...t.fields,
                            {
                                id: `field-${Date.now()}`,
                                name: 'newField',
                                type: 'string' as FieldType,
                                isPrimaryKey: false,
                                isRequired: true,
                                isUnique: false,
                            },
                        ],
                    }
                    : t,
            ),
        })),

    updateField: (tableId, fieldId, updates) =>
        set((s) => ({
            schemaTables: s.schemaTables.map((t) =>
                t.id === tableId
                    ? {
                        ...t,
                        fields: t.fields.map((f) =>
                            f.id === fieldId ? { ...f, ...updates } : f,
                        ),
                    }
                    : t,
            ),
        })),

    deleteField: (tableId, fieldId) =>
        set((s) => ({
            schemaTables: s.schemaTables.map((t) =>
                t.id === tableId
                    ? { ...t, fields: t.fields.filter((f) => f.id !== fieldId) }
                    : t,
            ),
        })),

    addRelation: (relation) =>
        set((s) => ({
            schemaTables: s.schemaTables.map((t) =>
                t.id === s.schemaTables.find((x) => x.name === relation.fromTable)?.id
                    ? {
                        ...t,
                        relations: [
                            ...t.relations,
                            { ...relation, id: `rel-${Date.now()}` },
                        ],
                    }
                    : t,
            ),
        })),

    deleteRelation: (tableId, relationId) =>
        set((s) => ({
            schemaTables: s.schemaTables.map((t) =>
                t.id === tableId
                    ? { ...t, relations: t.relations.filter((r) => r.id !== relationId) }
                    : t,
            ),
        })),

    // Generation
    validationErrors: [],
    generatedFiles: null,
    isGenerating: false,
    setValidationErrors: (errors) => set({ validationErrors: errors }),
    setGeneratedFiles: (files) => set({ generatedFiles: files }),
    setIsGenerating: (val) => set({ isGenerating: val }),
}));
