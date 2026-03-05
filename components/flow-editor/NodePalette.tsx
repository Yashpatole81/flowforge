'use client';

import { FlowNodeType } from '@/lib/store';
import { Play, Square, Globe, Shield, GitBranch, Database, CheckCircle, AlertCircle } from 'lucide-react';

const NODE_TYPES: { type: FlowNodeType; label: string; icon: React.FC<any>; color: string }[] = [
    { type: 'startNode', label: 'Start', icon: Play, color: 'var(--node-start)' },
    { type: 'apiEndpointNode', label: 'API Endpoint', icon: Globe, color: 'var(--node-api)' },
    { type: 'authCheckNode', label: 'Auth Check', icon: Shield, color: 'var(--node-auth)' },
    { type: 'decisionNode', label: 'Decision', icon: GitBranch, color: 'var(--node-decision)' },
    { type: 'dbOperationNode', label: 'DB Operation', icon: Database, color: 'var(--node-db)' },
    { type: 'responseNode', label: 'Response', icon: CheckCircle, color: 'var(--node-response)' },
    { type: 'errorNode', label: 'Error', icon: AlertCircle, color: 'var(--node-error)' },
    { type: 'endNode', label: 'End', icon: Square, color: 'var(--node-end)' },
];

export default function NodePalette() {
    const onDragStart = (e: React.DragEvent, type: FlowNodeType) => {
        e.dataTransfer.setData('application/reactflow', type);
        e.dataTransfer.effectAllowed = 'move';
    };

    return (
        <div className="w-64 border-r bg-card flex flex-col">
            <div className="p-4 border-b">
                <h2 className="font-semibold text-lg tracking-tight">Nodes</h2>
                <p className="text-xs text-muted-foreground mt-1">Drag and drop nodes</p>
            </div>
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
                {NODE_TYPES.map((node) => {
                    const Icon = node.icon;
                    return (
                        <div
                            key={node.type}
                            className="flex items-center gap-3 px-3 py-2 border rounded-lg cursor-grab hover:bg-accent hover:text-accent-foreground transition-colors"
                            onDragStart={(e) => onDragStart(e, node.type)}
                            draggable
                        >
                            <div
                                className="w-8 h-8 rounded shrink-0 flex items-center justify-center bg-background/50 border"
                                style={{ borderColor: node.color }}
                            >
                                <Icon className="w-4 h-4" style={{ color: node.color }} />
                            </div>
                            <span className="text-sm font-medium">{node.label}</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
