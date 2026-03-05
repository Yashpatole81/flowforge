'use client';

import { useState } from 'react';
import { useFlowForgeStore } from '@/lib/store';
import { validateIr, compileIr, generateWithAi } from '@/lib/ir-builder';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader2, Play, Code2, AlertTriangle, Workflow, Database, Save, CheckCircle2 } from 'lucide-react';
import FlowEditor from '@/components/flow-editor/FlowEditor';
import SchemaDesigner from '@/components/schema-designer/SchemaDesigner';

export default function Home() {
  const {
    projectMeta,
    setProjectMeta,
    nodes,
    validationErrors,
    setValidationErrors,
    isGenerating,
    setIsGenerating,
    generatedFiles,
    setGeneratedFiles,
  } = useFlowForgeStore();

  const [compileMode, setCompileMode] = useState<'manual' | 'ai'>('ai');
  const [showFilesDialog, setShowFilesDialog] = useState(false);

  const handleValidate = async () => {
    try {
      const res = await validateIr();
      if (!res.valid && res.errors) {
        setValidationErrors(res.errors);
      } else {
        setValidationErrors([]);
        alert('Validation successful! IR is structurally sound.');
      }
    } catch (e) {
      console.error(e);
      setValidationErrors(['Failed to connect to backend validator']);
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setValidationErrors([]);
    setGeneratedFiles({});

    try {
      const valRes = await validateIr();
      if (!valRes.valid && valRes.errors) {
        setValidationErrors(valRes.errors);
        setIsGenerating(false);
        return;
      }

      const genRes = compileMode === 'ai' ? await generateWithAi() : await compileIr();

      if (genRes.success && genRes.files) {
        // If manual compiler returns array, map to object. If AI returns object, use directly.
        let filesMap: Record<string, string> = {};
        if (Array.isArray(genRes.files)) {
          for (const f of genRes.files) {
            filesMap[f.path] = f.content;
          }
        } else {
          filesMap = genRes.files;
        }
        setGeneratedFiles(filesMap);
        setShowFilesDialog(true);
      } else if (genRes.errors) {
        setValidationErrors(genRes.errors);
      } else {
        setValidationErrors(['Unknown generation error occurred']);
      }
    } catch (e: any) {
      setValidationErrors([e.message || 'Failed to connect to generation endpoint']);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-screen w-full bg-background overflow-hidden relative">
      <header className="h-16 border-b flex items-center justify-between px-6 bg-surface shrink-0 z-10 glass">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.4)]">
              <Workflow className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight gradient-text">FlowForge</span>
          </div>

          <div className="h-6 w-px bg-border mx-2" />

          <div className="flex items-center gap-3">
            <Input
              value={projectMeta.name}
              onChange={(e) => setProjectMeta({ name: e.target.value })}
              className="h-8 w-40 text-sm bg-background/50"
              placeholder="Project Name"
            />
            <div className="flex items-center gap-1 bg-background/50 border rounded-md px-1 h-8">
              <select
                className="bg-transparent text-xs font-bold text-primary px-2 outline-none"
                value={projectMeta.apiMethod}
                onChange={(e) => setProjectMeta({ apiMethod: e.target.value as any })}
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>
              <Input
                value={projectMeta.apiPath}
                onChange={(e) => setProjectMeta({ apiPath: e.target.value })}
                className="h-6 w-32 text-xs border-none bg-transparent shadow-none px-1"
                placeholder="/api/resource"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={handleValidate} className="gap-2">
            <CheckCircle2 className="w-4 h-4 text-success" /> Validate
          </Button>
          <div className="h-6 w-px bg-border mx-1" />
          <div className="flex items-center bg-background/50 border p-1 rounded-md">
            <button
              className={`text-xs px-3 py-1 rounded transition-colors ${compileMode === 'manual' ? 'bg-secondary text-white' : 'text-muted-foreground hover:text-white'}`}
              onClick={() => setCompileMode('manual')}
            >
              Deterministic
            </button>
            <button
              className={`text-xs px-3 py-1 rounded transition-colors flex items-center gap-1 ${compileMode === 'ai' ? 'bg-primary text-white shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'text-muted-foreground hover:text-white'}`}
              onClick={() => setCompileMode('ai')}
            >
              AI Compiler
            </button>
          </div>
          <Button
            size="sm"
            onClick={handleGenerate}
            disabled={isGenerating || nodes.length === 0}
            className="gap-2 shadow-[0_0_15px_rgba(99,102,241,0.3)]"
          >
            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            Generate Backend
          </Button>
        </div>
      </header>

      <main className="flex-1 overflow-hidden relative">
        {validationErrors.length > 0 && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-destructive/90 text-destructive-foreground px-4 py-3 rounded-lg shadow-xl backdrop-blur-sm flex flex-col gap-1 max-w-xl w-full border border-destructive animate-fade-in-up">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="w-4 h-4" /> Validation Errors
              </div>
              <button className="text-xs opacity-70 hover:opacity-100" onClick={() => setValidationErrors([])}>Dismiss</button>
            </div>
            <ul className="text-xs space-y-1 list-disc pl-5 opacity-90">
              {validationErrors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        <Tabs defaultValue="flow" className="h-full flex flex-col">
          <div className="absolute top-4 left-4 z-40 bg-surface border rounded-lg shadow-lg p-1 glass">
            <TabsList className="bg-transparent h-auto p-0 gap-1">
              <TabsTrigger value="flow" className="data-[state=active]:bg-background/80 px-4 py-2 gap-2 text-xs">
                <Workflow className="w-3.5 h-3.5" /> Flow Editor
              </TabsTrigger>
              <TabsTrigger value="schema" className="data-[state=active]:bg-background/80 px-4 py-2 gap-2 text-xs">
                <Database className="w-3.5 h-3.5" /> Schema Designer
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="flow" className="flex-1 mt-0 h-full !outline-none p-0 relative">
            <FlowEditor />
          </TabsContent>

          <TabsContent value="schema" className="flex-1 mt-0 h-full !outline-none p-0 overflow-y-auto hidden data-[state=active]:block">
            <SchemaDesigner />
          </TabsContent>
        </Tabs>
      </main>

      {/* Generated Files Dialog */}
      <Dialog open={showFilesDialog} onOpenChange={setShowFilesDialog}>
        <DialogContent className="max-w-4xl w-[90vw] h-[85vh] flex flex-col p-0 overflow-hidden bg-surface border-border">
          <DialogHeader className="p-4 border-b shrink-0 bg-surface-2/30">
            <DialogTitle className="flex items-center gap-2">
              <Code2 className="w-5 h-5 text-primary" />
              Generated NestJS Source Code
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 flex overflow-hidden min-h-0">
            {generatedFiles && Object.keys(generatedFiles).length > 0 ? (
              <Tabs defaultValue={Object.keys(generatedFiles)[0]} className="flex-1 flex w-full h-full flex-col">
                <div className="border-b bg-background/50 overflow-x-auto shrink-0 flex items-end">
                  <TabsList className="h-10 bg-transparent p-0 justify-start w-max rounded-none">
                    {Object.keys(generatedFiles).map(filename => (
                      <TabsTrigger
                        key={filename}
                        value={filename}
                        className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-surface/50 h-10 px-4 text-xs"
                      >
                        {filename.split('/').pop()}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </div>
                <div className="flex-1 min-h-0 relative overflow-hidden bg-[#0d1117]">
                  {Object.entries(generatedFiles).map(([filename, content]) => (
                    <TabsContent key={filename} value={filename} className="h-full m-0 p-0 border-none outline-none overflow-auto">
                      <pre className="p-4 text-xs font-mono text-gray-300 w-full h-full">
                        <code>{content}</code>
                      </pre>
                    </TabsContent>
                  ))}
                </div>
              </Tabs>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground p-8">
                No files generated.
              </div>
            )}
          </div>
          <div className="p-4 border-t flex justify-between shrink-0 bg-surface-2/30">
            <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1.5 mb-1.5">
              <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-wider">
                {compileMode === 'ai' ? 'AI Compiler' : 'Deterministic Compiler'}
              </Badge>
              Generated {Object.keys(generatedFiles || {}).length} files
            </div>
            <Button variant="default" className="gap-2">
              <Save className="w-4 h-4" /> Download .zip
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
