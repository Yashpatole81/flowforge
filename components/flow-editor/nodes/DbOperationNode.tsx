'use client';

import { Handle, Position, NodeProps } from '@xyflow/react';
import { FlowNodeData, FlowNode } from '@/lib/store';
import { Database } from 'lucide-react';

const OPERATION_LABELS: Record<string, string> = {
    findMany: 'Find Many',
    findOne: 'Find One',
    create: 'Create',
    update: 'Update',
    delete: 'Delete',
};

export default function DbOperationNode({ data, selected }: NodeProps<FlowNode>) {
    const config = data.config as { table?: string; operation?: string };
    return (
        <div
            className={`ff-node px-4 py-3 ${selected ? 'selected' : ''}`}
            style={{ borderColor: 'var(--node-db)', minWidth: 185 }}
        >
            <Handle type="target" position={Position.Top} id="in" />
            <div className="flex items-center gap-2 mb-1.5">
                <div
                    className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(6,182,212,0.2)' }}
                >
                    <Database className="w-3.5 h-3.5" style={{ color: 'var(--node-db)' }} />
                </div>
                <span className="text-sm font-semibold" style={{ color: 'var(--node-db)' }}>
                    DB Operation
                </span>
            </div>
            <div className="flex items-center gap-1.5 mt-1">
                {config.operation && (
                    <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                        style={{ background: 'var(--node-db)', color: 'white' }}
                    >
                        {OPERATION_LABELS[config.operation] || config.operation}
                    </span>
                )}
                <span className="text-[11px] text-muted-foreground">
                    {config.table || 'table'}
                </span>
            </div>
            <Handle type="source" position={Position.Bottom} id="out" />
        </div>
    );
}
