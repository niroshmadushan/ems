import React, { useCallback, useEffect, useState, useRef } from 'react';
import ReactFlow, {
    useNodesState,
    useEdgesState,
    addEdge,
    Controls,
    Background,
    Handle,
    Position,
    MarkerType,
    ConnectionMode,
    ReactFlowProvider,
    Panel,
    type Node,
    type Edge,
    type Connection,
    BaseEdge,
    EdgeLabelRenderer,
    getBezierPath,
    useReactFlow
} from 'reactflow';
import 'reactflow/dist/style.css';
import dagre from 'dagre';
import { type User, user_role } from '@prisma/client';
import { Save, RefreshCw, X, GripVertical, Plus, Trash2 } from 'lucide-react';

// -- Custom Edge with Delete Button --
const CustomEdge = ({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    style = {},
    markerEnd,
    data, // Receive data
}: any) => {
    const { setEdges } = useReactFlow();
    const [edgePath, labelX, labelY] = getBezierPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetX,
        targetY,
        targetPosition,
    });

    const onEdgeClick = (evt: React.MouseEvent) => {
        evt.stopPropagation();
        setEdges((edges) => edges.filter((e) => e.id !== id));
    };

    // If readOnly, don't show the delete button
    const showDelete = !data?.readOnly;

    return (
        <>
            <BaseEdge path={edgePath} markerEnd={markerEnd} style={style} />
            <circle r="3" fill="#3b82f6">
                <animateMotion dur="2s" repeatCount="indefinite" path={edgePath} keyPoints="1;0" keyTimes="0;1" calcMode="linear" />
            </circle>
            <circle r="3" fill="#3b82f6">
                <animateMotion dur="2s" repeatCount="indefinite" begin="1s" path={edgePath} keyPoints="1;0" keyTimes="0;1" calcMode="linear" />
            </circle>
            {showDelete && (
                <EdgeLabelRenderer>
                    <div
                        style={{
                            position: 'absolute',
                            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
                            fontSize: 12,
                            pointerEvents: 'all',
                        }}
                        className="nodrag nopan"
                    >
                        <button
                            className="w-5 h-5 bg-white dark:bg-black border border-red-200 dark:border-red-900 rounded-full flex items-center justify-center text-red-500 hover:bg-red-50 dark:hover:bg-red-900/50 transition-colors"
                            onClick={onEdgeClick}
                            title="Remove Connection"
                        >
                            <X className="w-3 h-3" />
                        </button>
                    </div>
                </EdgeLabelRenderer>
            )}
        </>
    );
};

const edgeTypes = {
    custom: CustomEdge,
};

// -- Custom Node --
// We pass a delete handler via data
const UserNode = ({ id, data }: { id: string, data: any }) => {
    const { setNodes, setEdges } = useReactFlow();

    const onDelete = () => {
        // Remove node and connected edges
        setNodes((nodes) => nodes.filter((n) => n.id !== id));
        setEdges((edges) => edges.filter((e) => e.source !== id && e.target !== id));
    };

    // Only clickable if readOnly and callback exists
    const isClickable = data.readOnly && data.onNodeClick;

    return (
        <div
            onClick={() => isClickable && data.onNodeClick({ id, ...data })}
            className={`px-4 py-3 rounded-xl bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-[#222] min-w-[200px] group transition-all relative ${isClickable ? 'cursor-pointer hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/10 active:scale-95' : 'hover:border-blue-500/50'}`}
        >
            <Handle type="target" position={Position.Top} className="!bg-slate-300 dark:!bg-slate-700 !w-3 !h-1.5 !rounded-full !-top-1.5 transition-colors group-hover:!bg-blue-400" />

            {/* Delete Button (Visible on Hover) - Only if NOT readOnly */}
            {!data.readOnly && (
                <button
                    onClick={(e) => { e.stopPropagation(); onDelete(); }}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-[#222] rounded-full flex items-center justify-center text-slate-400 hover:text-red-500 hover:border-red-200 opacity-0 group-hover:opacity-100 transition-all z-10"
                    title="Remove from Chart"
                >
                    <Trash2 className="w-3 h-3" />
                </button>
            )}

            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-[#111] overflow-hidden shrink-0 border border-slate-100 dark:border-[#222]">
                    {data.image ? (
                        <img src={data.image} alt="" className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs font-black text-slate-400">
                            {data.label.charAt(0)}
                        </div>
                    )}
                </div>
                <div>
                    <h3 className="text-xs font-black text-slate-800 dark:text-white leading-none mb-0.5">{data.label}</h3>
                    <div className="flex items-center gap-1">
                        <span className={`w-1.5 h-1.5 rounded-full ${data.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{data.role?.replace("_", " ")}</p>
                    </div>
                </div>
            </div>
            <p className="text-[8px] font-medium text-slate-500 mt-2 pl-1 border-l-2 border-slate-100 dark:border-[#222]">
                {data.designation || "No Designation"}
            </p>

            <Handle type="source" position={Position.Bottom} className="!bg-blue-500 !w-3 !h-1.5 !rounded-full !-bottom-1.5" />
        </div>
    );
};

const nodeTypes = { userNode: UserNode };

// -- Layout Logic --
const getLayoutedElements = (nodes: any[], edges: any[], direction = 'TB') => {
    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));
    dagreGraph.setGraph({ rankdir: direction, ranksep: 100, nodesep: 80 });

    nodes.forEach((node) => {
        dagreGraph.setNode(node.id, { width: 220, height: 100 });
    });

    edges.forEach((edge) => {
        dagreGraph.setEdge(edge.source, edge.target);
    });

    dagre.layout(dagreGraph);

    return {
        nodes: nodes.map((node) => {
            const nodeWithPosition = dagreGraph.node(node.id);
            return {
                ...node,
                targetPosition: 'top',
                sourcePosition: 'bottom',
                position: {
                    x: nodeWithPosition.x - 110,
                    y: nodeWithPosition.y - 50,
                },
            };
        }),
        edges,
    };
};

interface OrgChartProps {
    users: (User & { reportingTo: { id: string } | null })[];
    onSave?: (updates: any[]) => void;
    isSaving?: boolean;
    readOnly?: boolean;
    onNodeClick?: (user: User) => void;
}

const OrgChartInner = ({ users, onSave, isSaving, readOnly = false, onNodeClick }: OrgChartProps) => {
    const reactFlowWrapper = useRef<HTMLDivElement>(null);
    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);
    const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

    // Initial Load
    useEffect(() => {
        if (!users || users.length === 0) return;
        if (nodes.length > 0) return;

        // Create Set of Parent IDs to identify roots who are parents
        const parentIds = new Set(users.map(u => u.reportingTo?.id).filter(Boolean));

        const initialNodes: Node[] = users
            .filter(u => {
                // Show if:
                // 1. Has saved position (User explicitly placed them)
                // 2. Has a manager (Is part of tree)
                // 3. Is a manager (Has children)
                // Otherwise -> Orphan in Toolkit
                return (u.nodeX !== null && u.nodeY !== null) || u.reportingTo?.id || parentIds.has(u.id);
            })
            .map(u => ({
                id: u.id,
                type: 'userNode',
                data: {
                    label: u.name,
                    role: u.role,
                    image: u.image,
                    designation: u.designation,
                    status: u.status,
                    readOnly: readOnly, // Pass readOnly to node
                    onNodeClick: onNodeClick // Pass callback
                },
                position: { x: u.nodeX ?? 0, y: u.nodeY ?? 0 }
            }));

        const initialEdges: Edge[] = users
            .filter(u => u.reportingTo?.id)
            .map(u => ({
                id: `e-${u.reportingTo!.id}-${u.id}`,
                source: u.reportingTo!.id,
                target: u.id,
                type: 'custom', // Use CustomEdge
                animated: true,
                style: { stroke: '#94a3b8', strokeWidth: 2 },
                data: { readOnly } // Pass to edge
            }));

        const needsLayout = initialNodes.some(n => n.position.x === 0 && n.position.y === 0);

        if (needsLayout) {
            const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(initialNodes, initialEdges);
            setNodes(layoutedNodes);
            setEdges(layoutedEdges);
        } else {
            setNodes(initialNodes);
            setEdges(initialEdges);
        }
    }, [users, setNodes, setEdges, nodes.length, readOnly]);

    const onConnect = useCallback((params: Connection) => {
        if (readOnly) return;
        setEdges((eds) => addEdge({
            ...params,
            type: 'custom',
            animated: true,
            style: { stroke: '#3b82f6', strokeWidth: 2 }
        }, eds));
        setHasUnsavedChanges(true);
    }, [setEdges, readOnly]);

    const onDragOver = useCallback((event: React.DragEvent) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = readOnly ? 'none' : 'move';
    }, [readOnly]);

    const onDrop = useCallback(
        (event: React.DragEvent) => {
            if (readOnly) return;
            event.preventDefault();

            const type = event.dataTransfer.getData('application/reactflow');
            const userId = event.dataTransfer.getData('userId');

            if (typeof type === 'undefined' || !userId) return;
            if (nodes.find(n => n.id === userId)) return; // Already on canvas

            const user = users.find(u => u.id === userId);
            if (!user) return;

            const position = reactFlowInstance.screenToFlowPosition({
                x: event.clientX,
                y: event.clientY,
            });

            const newNode: Node = {
                id: userId,
                type: 'userNode',
                position,
                data: {
                    label: user.name,
                    role: user.role,
                    image: user.image,
                    designation: user.designation,
                    status: user.status,
                    readOnly,
                    onNodeClick
                },
            };

            setNodes((nds) => nds.concat(newNode));
            setHasUnsavedChanges(true);
        },
        [reactFlowInstance, nodes, users, setNodes, readOnly]
    );

    // Track Changes
    useEffect(() => {
        // We can't easily detect deeply nested changes without diffing,
        // but triggering 'hasUnsaved' on specific actions (drop, connect, delete) is better than expensive listeners.
        // We added explicit headers to onConnect, onDrop.
        // For internal moves (handled by onNodesChange), we hook below:
    }, []);

    const onNodesChangeWithFlag = useCallback((changes: any) => {
        onNodesChange(changes);
        // Detect drag or remove
        if (!readOnly) {
            if (changes.some((c: any) => c.type === 'position' && c.dragging)) setHasUnsavedChanges(true);
            if (changes.some((c: any) => c.type === 'remove')) setHasUnsavedChanges(true);
        }
    }, [onNodesChange, readOnly]);

    const onEdgesChangeWithFlag = useCallback((changes: any) => {
        onEdgesChange(changes);
        if (!readOnly && changes.length > 0) setHasUnsavedChanges(true);
    }, [onEdgesChange, readOnly]);


    const handleSave = () => {
        if (readOnly || !onSave) return;
        const updates = nodes.map(node => {
            const incomingEdge = edges.find(e => e.target === node.id);
            const parentId = incomingEdge ? incomingEdge.source : null;

            return {
                id: node.id,
                nodeX: node.position.x,
                nodeY: node.position.y,
                reportingToId: parentId
            };
        });

        // Also, what about nodes REMOVED from the graph?
        // Current logic: AdminUsers page passes ALL users. 
        // If a user is NOT in 'nodes', their reportingToId should optionally be cleared?
        // Or do we just update the ones present?

        // If the user wants to "Delete" a node from the chart, does that mean "Fire them"? No.
        // It likely means "Reset their reporting structure".
        // To support this, we should identify users NOT in 'nodes' but IN 'users'. 
        // For them, we send reportingToId: null, nodeX: null, nodeY: null.

        const displayedIds = new Set(nodes.map(n => n.id));
        const removedUsers = users.filter(u => !displayedIds.has(u.id)).map(u => ({
            id: u.id,
            nodeX: null, // Reset pos
            nodeY: null, // Reset pos
            reportingToId: null // Reset manager
        }));

        // However, Prisma schema expects Float for X/Y. null is fine if optional.
        onSave([...updates, ...(removedUsers as any)]);
        setHasUnsavedChanges(false);
    };

    const handleAutoLayout = () => {
        const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(nodes, edges);
        setNodes([...layoutedNodes]);
        setEdges([...layoutedEdges]);
        if (!readOnly) setHasUnsavedChanges(true);
    };

    // Sidebar Data
    const displayedNodeIds = new Set(nodes.map(n => n.id));
    const unmappedUsers = users.filter(u => !displayedNodeIds.has(u.id));

    const onDragStart = (event: React.DragEvent, user: User) => {
        if (readOnly) return;
        event.dataTransfer.setData('application/reactflow', 'userNode');
        event.dataTransfer.setData('userId', user.id);
        event.dataTransfer.effectAllowed = 'move';
    };

    return (
        <div className="flex h-full min-h-[700px] border border-slate-100 dark:border-[#1a1a1a] rounded-xl overflow-hidden bg-slate-50/50 dark:bg-[#050505]">
            <ReactFlowProvider>
                {/* SIDEBAR */}
                <div className={`w-48 bg-white dark:bg-[#0a0a0a] border-r border-slate-100 dark:border-[#1a1a1a] flex flex-col shrink-0 transition-all ${readOnly ? 'w-64' : 'w-48'}`}>
                    <div className="p-3 border-b border-slate-100 dark:border-[#1a1a1a] bg-slate-50/50 dark:bg-slate-900/10">
                        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                            {readOnly ? 'Team Directory' : 'Toolkit'}
                        </h3>
                        <p className="text-[8px] text-slate-400 mt-0.5">
                            {readOnly ? 'Click to view details' : 'Drag to Add'}
                        </p>
                    </div>

                    <div className="flex-1 overflow-y-auto p-2 space-y-4 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-200 [&::-webkit-scrollbar-thumb]:dark:bg-slate-800 [&::-webkit-scrollbar-thumb]:rounded-full">
                        {Object.values(user_role).map(role => {
                            // If readOnly, show ALL users for that role. If edit mode, show only unmapped.
                            const roleUsers = readOnly
                                ? users.filter(u => u.role === role)
                                : unmappedUsers.filter(u => u.role === role);

                            if (roleUsers.length === 0) return null;

                            return (
                                <div key={role} className="space-y-1">
                                    <div className="flex items-center gap-1.5 px-1">
                                        <span className="w-1 h-1 rounded-full bg-blue-500/50" />
                                        <h4 className="text-[7px] font-black uppercase text-slate-400 tracking-wider">{role.replace("_", " ")}</h4>
                                    </div>
                                    <div className="space-y-1">
                                        {roleUsers.map(user => (
                                            <div
                                                key={user.id}
                                                className={`flex items-center gap-2 p-1.5 rounded-lg border border-slate-100 dark:border-[#222] bg-white dark:bg-[#0f0f0f] transition-all group ${!readOnly ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer hover:border-blue-500/50 hover:bg-blue-50/50 dark:hover:bg-blue-900/20 active:scale-95'}`}
                                                onDragStart={(event) => onDragStart(event, user)}
                                                onClick={() => readOnly && onNodeClick && onNodeClick(user)}
                                                draggable={!readOnly}
                                            >
                                                <div className="w-5 h-5 rounded-md bg-slate-100 dark:bg-black overflow-hidden border border-slate-100 dark:border-[#333] shrink-0">
                                                    {user.image ? <img src={user.image} className="w-full h-full object-cover" /> : <div className="text-[7px] flex items-center justify-center h-full font-bold text-slate-400">{user.name?.charAt(0)}</div>}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-[9px] font-bold text-slate-700 dark:text-slate-300 truncate w-full group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{user.name}</p>
                                                    {readOnly && <p className="text-[7px] text-slate-400 truncate leading-none mt-0.5">{user.designation}</p>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                        {(!readOnly && unmappedUsers.length === 0) && (
                            <div className="text-center py-10 opacity-30">
                                <p className="text-[8px] font-black uppercase text-slate-400 tracking-widest">All nodes mapped</p>
                            </div>
                        )}
                        {(readOnly && users.length === 0) && (
                            <div className="text-center py-10 opacity-30">
                                <p className="text-[8px] font-black uppercase text-slate-400 tracking-widest">No Members</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* CANVAS */}
                <div className="flex-1 relative" ref={reactFlowWrapper}>
                    <ReactFlow
                        nodes={nodes}
                        edges={edges}
                        onNodesChange={onNodesChangeWithFlag}
                        onEdgesChange={onEdgesChangeWithFlag}
                        onConnect={onConnect}
                        onInit={setReactFlowInstance}
                        onDrop={onDrop}
                        onDragOver={onDragOver}
                        nodeTypes={nodeTypes}
                        edgeTypes={edgeTypes}
                        connectionMode={ConnectionMode.Loose}
                        fitView
                        attributionPosition="bottom-right"
                        minZoom={0.5}
                        maxZoom={1.5}
                        deleteKeyCode={readOnly ? [] : ['Backspace', 'Delete']}
                        nodesDraggable={!readOnly}
                        nodesConnectable={!readOnly}
                        elementsSelectable={!readOnly}
                    >
                        <Controls showInteractive={!readOnly} className="!bg-white dark:!bg-black !border-slate-100 dark:!border-[#222] !shadow-none" />
                        <Background color="#94a3b8" gap={20} size={1} className="opacity-20" />

                        <Panel position="top-right" className="flex items-center gap-2">
                            <button
                                onClick={handleAutoLayout}
                                className="h-8 px-3 bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#222] rounded-lg text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-blue-500 hover:border-blue-500/50 transition-all flex items-center gap-2"
                            >
                                <RefreshCw className="w-3 h-3" />
                                Auto Layout
                            </button>
                            {!readOnly && onSave && (
                                <button
                                    onClick={handleSave}
                                    disabled={!hasUnsavedChanges || isSaving}
                                    className={`h-8 px-4 rounded-lg text-[10px] font-black uppercase tracking-widest text-white flex items-center gap-2 transition-all ${hasUnsavedChanges && !isSaving ? 'bg-blue-600 hover:bg-blue-700 hover:scale-105' : 'bg-slate-300 dark:bg-[#222] cursor-not-allowed opacity-70'}`}
                                >
                                    <Save className="w-3 h-3" />
                                    {isSaving ? 'Saving...' : 'Save Draft'}
                                </button>
                            )}
                        </Panel>

                        {hasUnsavedChanges && !isSaving && !readOnly && (
                            <Panel position="bottom-center">
                                <div className="px-4 py-2 bg-yellow-500/10 border border-yellow-500/20 backdrop-blur-md text-yellow-600 dark:text-yellow-400 text-[10px] font-bold rounded-full animate-in slide-in-from-bottom-5">
                                    Unsaved Changes - Click Save to apply
                                </div>
                            </Panel>
                        )}
                    </ReactFlow>
                </div>
            </ReactFlowProvider>
        </div>
    );
};

export default function OrgChart(props: OrgChartProps) {
    return (
        <ReactFlowProvider>
            <OrgChartInner {...props} />
        </ReactFlowProvider>
    );
}
