'use client';

import { useFlowForgeStore } from '@/lib/store';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function NodeConfigPanel({ nodeId }: { nodeId: string }) {
    const { nodes, updateNodeConfig, schemaTables } = useFlowForgeStore();
    const node = nodes.find((n) => n.id === nodeId);

    if (!node) return null;

    const config = node.data.config as Record<string, any>;
    const type = node.data.nodeType;

    const handleChange = (key: string, value: any) => {
        updateNodeConfig(nodeId, { [key]: value });
    };

    return (
        <div className="w-80 border-l bg-card flex flex-col">
            <div className="p-4 border-b">
                <h2 className="font-semibold text-lg tracking-tight">Configuration</h2>
                <p className="text-xs text-muted-foreground mt-1">
                    {node.data.label} Node • {nodeId}
                </p>
            </div>

            <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">

                    {type === 'apiEndpointNode' && (
                        <>
                            <div className="space-y-2">
                                <Label>HTTP Method</Label>
                                <Select
                                    value={config.method || 'GET'}
                                    onValueChange={(val) => handleChange('method', val)}
                                >
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="GET">GET</SelectItem>
                                        <SelectItem value="POST">POST</SelectItem>
                                        <SelectItem value="PUT">PUT</SelectItem>
                                        <SelectItem value="PATCH">PATCH</SelectItem>
                                        <SelectItem value="DELETE">DELETE</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Path</Label>
                                <Input
                                    value={config.path || ''}
                                    onChange={(e) => handleChange('path', e.target.value)}
                                    placeholder="/users"
                                />
                            </div>
                        </>
                    )}

                    {type === 'authCheckNode' && (
                        <div className="space-y-2">
                            <Label>Required Roles (comma separated)</Label>
                            <Input
                                value={(config.roles || []).join(', ')}
                                onChange={(e) => handleChange('roles', e.target.value.split(',').map(r => r.trim()).filter(Boolean))}
                                placeholder="admin, user"
                            />
                        </div>
                    )}

                    {type === 'decisionNode' && (
                        <div className="space-y-2">
                            <Label>Condition (JS Expression)</Label>
                            <Input
                                value={config.condition || ''}
                                onChange={(e) => handleChange('condition', e.target.value)}
                                placeholder="user.role === 'admin'"
                            />
                        </div>
                    )}

                    {type === 'dbOperationNode' && (
                        <>
                            <div className="space-y-2">
                                <Label>Table</Label>
                                <Select
                                    value={config.table || ''}
                                    onValueChange={(val) => handleChange('table', val)}
                                >
                                    <SelectTrigger><SelectValue placeholder="Select Table" /></SelectTrigger>
                                    <SelectContent>
                                        {schemaTables.map(t => (
                                            <SelectItem key={t.id} value={t.name}>{t.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Operation</Label>
                                <Select
                                    value={config.operation || ''}
                                    onValueChange={(val) => handleChange('operation', val)}
                                >
                                    <SelectTrigger><SelectValue placeholder="Select Operation" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="findMany">Find Many</SelectItem>
                                        <SelectItem value="findOne">Find One</SelectItem>
                                        <SelectItem value="create">Create</SelectItem>
                                        <SelectItem value="update">Update</SelectItem>
                                        <SelectItem value="delete">Delete</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </>
                    )}

                    {(type === 'responseNode' || type === 'errorNode') && (
                        <>
                            <div className="space-y-2">
                                <Label>Status Code</Label>
                                <Input
                                    type="number"
                                    value={config.statusCode || (type === 'responseNode' ? 200 : 400)}
                                    onChange={(e) => handleChange('statusCode', parseInt(e.target.value))}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Message</Label>
                                <Input
                                    value={config.message || ''}
                                    onChange={(e) => handleChange('message', e.target.value)}
                                    placeholder={type === 'responseNode' ? "Success" : "Error occurred"}
                                />
                            </div>
                        </>
                    )}

                    {type === 'startNode' || type === 'endNode' ? (
                        <p className="text-sm text-muted-foreground">No configuration required for this node type.</p>
                    ) : null}

                </div>
            </ScrollArea>
        </div>
    );
}
