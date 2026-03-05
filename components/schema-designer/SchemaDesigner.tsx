'use client';

import { useFlowForgeStore } from '@/lib/store';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus, Trash2, Database, KeySquare } from 'lucide-react';

export default function SchemaDesigner() {
    const {
        schemaTables,
        addTable,
        deleteTable,
        updateTableName,
        addField,
        updateField,
        deleteField,
    } = useFlowForgeStore();

    return (
        <div className="flex h-full w-full bg-background overflow-hidden relative">
            <div className="absolute inset-0 pattern-dots opacity-20 pointer-events-none" />
            <ScrollArea className="flex-1 p-8">
                <div className="max-w-6xl mx-auto space-y-6">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Schema Designer</h1>
                            <p className="text-muted-foreground mt-1">Visually build your PostgreSQL tables and relationships.</p>
                        </div>
                        <Button onClick={() => addTable('NewTable')} className="gap-2">
                            <Plus className="w-4 h-4" /> Add Table
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {schemaTables.map((table) => (
                            <Card key={table.id} className="ff-card overflow-hidden flex flex-col">
                                <div className="p-4 border-b bg-surface-2/50 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Database className="w-4 h-4 text-primary" />
                                        <Input
                                            value={table.name}
                                            onChange={(e) => updateTableName(table.id, e.target.value)}
                                            className="h-7 text-sm font-semibold bg-transparent border-transparent px-1 hover:border-input focus:border-input focus:bg-background transition-colors"
                                        />
                                    </div>
                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:bg-destructive/10" onClick={() => deleteTable(table.id)}>
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>

                                <div className="p-4 flex-1 flex flex-col gap-3">
                                    {table.fields.map((field) => (
                                        <div key={field.id} className="flex flex-col gap-2 p-3 border rounded-md bg-background/50 relative group">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6 absolute right-2 top-2 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                                                onClick={() => deleteField(table.id, field.id)}
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </Button>

                                            <div className="flex items-center gap-2 pr-6">
                                                {field.isPrimaryKey && <KeySquare className="w-3.5 h-3.5 text-warning shrink-0" />}
                                                <Input
                                                    value={field.name}
                                                    onChange={(e) => updateField(table.id, field.id, { name: e.target.value })}
                                                    className="h-7 text-xs flex-1"
                                                    placeholder="field_name"
                                                />
                                            </div>

                                            <div className="flex items-center gap-2 mt-1">
                                                <Select
                                                    value={field.type}
                                                    onValueChange={(val: any) => updateField(table.id, field.id, { type: val })}
                                                >
                                                    <SelectTrigger className="h-7 text-xs w-[110px]">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="string">String</SelectItem>
                                                        <SelectItem value="number">Number</SelectItem>
                                                        <SelectItem value="boolean">Boolean</SelectItem>
                                                        <SelectItem value="uuid">UUID</SelectItem>
                                                        <SelectItem value="date">Date</SelectItem>
                                                        <SelectItem value="json">JSON</SelectItem>
                                                    </SelectContent>
                                                </Select>

                                                <div className="flex items-center gap-2 ml-auto">
                                                    <Label className="text-[10px] text-muted-foreground flex items-center gap-1 cursor-pointer">
                                                        PK
                                                        <Switch
                                                            checked={field.isPrimaryKey}
                                                            onCheckedChange={(checked) => updateField(table.id, field.id, { isPrimaryKey: checked })}
                                                            className="scale-[0.6] origin-left"
                                                        />
                                                    </Label>
                                                    <Label className="text-[10px] text-muted-foreground flex items-center gap-1 cursor-pointer">
                                                        Req
                                                        <Switch
                                                            checked={field.isRequired}
                                                            onCheckedChange={(checked) => updateField(table.id, field.id, { isRequired: checked })}
                                                            className="scale-[0.6] origin-left"
                                                        />
                                                    </Label>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    <Button variant="outline" size="sm" className="w-full mt-2 border-dashed gap-2 text-xs h-8" onClick={() => addField(table.id)}>
                                        <Plus className="w-3.5 h-3.5" /> Add Field
                                    </Button>
                                </div>
                            </Card>
                        ))}

                        {schemaTables.length === 0 && (
                            <div className="col-span-full py-20 flex flex-col items-center justify-center text-center opacity-50">
                                <Database className="w-12 h-12 mb-4" />
                                <h3 className="text-xl font-semibold mb-2">No tables found</h3>
                                <p className="text-sm">Click "Add Table" to start building your database schema.</p>
                            </div>
                        )}
                    </div>
                </div>
            </ScrollArea>
        </div>
    );
}
