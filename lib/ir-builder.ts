import { useFlowForgeStore } from './store';
import type { Ir } from './types';

/**
 * Converts the current Zustand store state into the strict IR format
 * expected by the backend validation and compiler endpoints.
 */
export function buildIr(): Ir {
    const state = useFlowForgeStore.getState();
    const { projectMeta, nodes, edges, schemaTables } = state;

    // Build adjacency: node.id -> list of next node ids
    const adjacencyMap: Record<string, string[]> = {};
    for (const node of nodes) {
        adjacencyMap[node.id] = [];
    }
    for (const edge of edges) {
        if (adjacencyMap[edge.source]) {
            adjacencyMap[edge.source].push(edge.target);
        }
    }

    return {
        metadata: {
            projectName: projectMeta.name,
            backend: 'nestjs',
            language: 'typescript',
        },
        database: {
            tables: schemaTables.map((t) => ({
                name: t.name,
                fields: t.fields.map((f) => ({
                    name: f.name,
                    type: f.type,
                    isPrimaryKey: f.isPrimaryKey,
                    isRequired: f.isRequired,
                    isUnique: f.isUnique,
                    defaultValue: f.defaultValue,
                })),
                relations: t.relations.map((r) => ({
                    fromTable: r.fromTable,
                    toTable: r.toTable,
                    type: r.type,
                    foreignKey: r.foreignKey,
                })),
            })),
        },
        api: {
            method: projectMeta.apiMethod,
            path: projectMeta.apiPath,
        },
        auth: {
            required: projectMeta.authRequired,
            roles: projectMeta.authRoles,
        },
        flow: {
            steps: nodes.map((node) => {
                const typeMap: Record<string, string> = {
                    startNode: 'start',
                    apiEndpointNode: 'api-endpoint',
                    authCheckNode: 'auth-check',
                    decisionNode: 'decision',
                    dbOperationNode: 'db-operation',
                    responseNode: 'response',
                    errorNode: 'error',
                    endNode: 'end',
                };
                return {
                    id: node.id,
                    type: typeMap[node.data.nodeType] as Ir['flow']['steps'][0]['type'],
                    config: node.data.config,
                    next: adjacencyMap[node.id] || [],
                };
            }),
        },
        responses: {
            success: { statusCode: 200, body: {} },
            error: { statusCode: 400, body: {} },
        },
    };
}

/**
 * Calls the backend to validate the current IR.
 */
export async function validateIr(): Promise<{ valid: boolean; errors: string[] }> {
    const ir = buildIr();
    const res = await fetch('http://localhost:3001/api/ir/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ir),
    });
    return res.json();
}

/**
 * Calls the backend to generate code (manually) from the IR.
 */
export async function compileIr(): Promise<{
    success: boolean;
    files?: Array<{ path: string; content: string }>;
    errors?: string[];
}> {
    const ir = buildIr();
    const res = await fetch('http://localhost:3001/api/compiler/compile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ir),
    });
    return res.json();
}

/**
 * Calls the backend to generate code using AI from the validated IR.
 */
export async function generateWithAi(): Promise<{
    success: boolean;
    files?: Record<string, string>;
    errors?: string[];
}> {
    const ir = buildIr();
    const res = await fetch('http://localhost:3001/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ir),
    });
    return res.json();
}
