// Mirrors the backend IR schema for frontend type safety

export interface Ir {
    metadata: {
        projectName: string;
        backend: 'nestjs';
        language: 'typescript';
    };
    database: {
        tables: {
            name: string;
            fields: {
                name: string;
                type: 'string' | 'number' | 'boolean' | 'date' | 'json' | 'uuid';
                isPrimaryKey: boolean;
                isRequired: boolean;
                isUnique: boolean;
                defaultValue?: string;
            }[];
            relations: {
                fromTable: string;
                toTable: string;
                type: 'one-to-one' | 'one-to-many' | 'many-to-many';
                foreignKey: string;
            }[];
        }[];
    };
    api: {
        method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
        path: string;
        description?: string;
    };
    auth: {
        required: boolean;
        roles: string[];
    };
    flow: {
        steps: {
            id: string;
            type:
            | 'start'
            | 'api-endpoint'
            | 'auth-check'
            | 'decision'
            | 'db-operation'
            | 'response'
            | 'error'
            | 'end';
            config: Record<string, unknown>;
            next: string[];
        }[];
    };
    responses: {
        success?: { statusCode: number; body: Record<string, unknown> };
        error?: { statusCode: number; body: Record<string, unknown> };
    };
}
