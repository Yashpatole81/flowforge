'use client';

import { useCallback, useRef } from 'react';
import {
    ReactFlow,
    Background,
    Controls,
    MiniMap,
    BackgroundVariant,
    Panel,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useFlowForgeStore, FlowNodeType } from '@/lib/store';
import StartNode from './nodes/StartNode';
import EndNode from './nodes/EndNode';
import ApiEndpointNode from './nodes/ApiEndpointNode';
import AuthCheckNode from './nodes/AuthCheckNode';
import DecisionNode from './nodes/DecisionNode';
import DbOperationNode from './nodes/DbOperationNode';
import ResponseNode from './nodes/ResponseNode';
import ErrorNode from './nodes/ErrorNode';
import NodePalette from './NodePalette';
import NodeConfigPanel from './NodeConfigPanel';

const nodeTypes: any = {
    startNode: StartNode,
    endNode: EndNode,
    apiEndpointNode: ApiEndpointNode,
    authCheckNode: AuthCheckNode,
    decisionNode: DecisionNode,
    dbOperationNode: DbOperationNode,
    responseNode: ResponseNode,
    errorNode: ErrorNode,
};

export default function FlowEditor() {
    const {
        nodes,
        edges,
        onNodesChange,
        onEdgesChange,
        onConnect,
        addNode,
        setSelectedNode,
        selectedNodeId,
    } = useFlowForgeStore();

    const flowWrapper = useRef<HTMLDivElement>(null);

    const onNodeClick = useCallback(
        (_: React.MouseEvent, node: { id: string }) => {
            setSelectedNode(node.id);
        },
        [setSelectedNode],
    );

    const onPaneClick = useCallback(() => {
        setSelectedNode(null);
    }, [setSelectedNode]);

    const onDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    }, []);

    const onDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            const type = e.dataTransfer.getData('application/reactflow') as FlowNodeType;
            if (!type || !flowWrapper.current) return;

            const rect = flowWrapper.current.getBoundingClientRect();
            const position = {
                x: e.clientX - rect.left - 80,
                y: e.clientY - rect.top - 40,
            };
            addNode(type, position);
        },
        [addNode],
    );

    return (
        <div className="flex h-full" ref={flowWrapper}>
            {/* Left palette */}
            <NodePalette />

            {/* Canvas */}
            <div className="flex-1 relative">
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onConnect={onConnect}
                    onNodeClick={onNodeClick}
                    onPaneClick={onPaneClick}
                    onDragOver={onDragOver}
                    onDrop={onDrop}
                    nodeTypes={nodeTypes}
                    fitView
                    defaultEdgeOptions={{
                        animated: true,
                        style: { stroke: 'var(--ff-accent)', strokeWidth: 2 },
                    }}
                >
                    <Background
                        variant={BackgroundVariant.Dots}
                        gap={20}
                        size={1}
                        color="var(--ff-border)"
                    />
                    <Controls />
                    <MiniMap
                        nodeColor={(node) => {
                            const colorMap: Record<string, string> = {
                                startNode: 'var(--node-start)',
                                endNode: 'var(--node-end)',
                                apiEndpointNode: 'var(--node-api)',
                                authCheckNode: 'var(--node-auth)',
                                decisionNode: 'var(--node-decision)',
                                dbOperationNode: 'var(--node-db)',
                                responseNode: 'var(--node-response)',
                                errorNode: 'var(--node-error)',
                            };
                            return colorMap[node.type || ''] || 'var(--ff-border)';
                        }}
                        maskColor="rgba(15,23,42,0.6)"
                    />
                    <Panel position="top-center">
                        <div
                            className="text-xs px-3 py-1.5 rounded-full glass"
                            style={{ color: 'var(--ff-text-muted)' }}
                        >
                            Drag nodes from the palette • Connect handles to build your flow
                        </div>
                    </Panel>
                </ReactFlow>
            </div>

            {/* Right config panel */}
            {selectedNodeId && <NodeConfigPanel nodeId={selectedNodeId} />}
        </div>
    );
}
