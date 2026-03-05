'use client';

import { Handle, Position, NodeProps } from '@xyflow/react';
import { FlowNodeData, FlowNode } from '@/lib/store';
import { Shield } from 'lucide-react';

export default function AuthCheckNode({ data, selected }: NodeProps<FlowNode>) {
    const config = data.config as { roles?: string[] };
    return (
        <div
            className={`ff-node px-4 py-3 ${selected ? 'selected' : ''}`}
            style={{ borderColor: 'var(--node-auth)', minWidth: 170 }}
        >
            <Handle type="target" position={Position.Top} id="in" />
            <div className="flex items-center gap-2 mb-1">
                <div
                    className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(245,158,11,0.2)' }}
                >
                    <Shield className="w-3.5 h-3.5" style={{ color: 'var(--node-auth)' }} />
                </div>
                <span className="text-sm font-semibold" style={{ color: 'var(--node-auth)' }}>
                    Auth Check
                </span>
            </div>
            {config.roles && config.roles.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1">
                    {config.roles.map((r) => (
                        <span
                            key={r}
                            className="text-[10px] px-1.5 py-0.5 rounded"
                            style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--node-auth)' }}
                        >
                            {r}
                        </span>
                    ))}
                </div>
            )}
            <Handle type="source" position={Position.Bottom} id="out" />
        </div>
    );
}
