import { NextResponse } from 'next/server';
import { ekyte } from '@/lib/ekyte';
import { readDB } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const db = await readDB();
    const { searchParams } = new URL(request.url);
    const dateFilter = searchParams.get('date') || new Date().toISOString().split('T')[0];
    
    // 1. Busca dados reais do Ekyte
    let portfolio = await ekyte.listWorkspaces();
    
    if (!portfolio || portfolio.length === 0) {
      portfolio = Object.keys(db.clientSquads || {}).map(id => ({
        id: parseInt(id),
        name: `Cliente ${id}`
      }));
    }

    // 2. Mesclar com metadados locais
    const enrichedPortfolio = portfolio.map((client: any) => {
      const status = db.clientStatuses?.[client.id] || {};
      const squad = db.clientSquads?.[client.id] || "SEM SQUAD";
      
      // Tarefas locais
      const localTasks = (db.localTasks || [])
        .filter((t: any) => String(t.workspaceId) === String(client.id))
        .map((t: any) => ({
          id: t.id,
          title: t.title,
          status: t.isSyncPending ? 'Sync Pendente' : 'Ativo',
          dueDate: t.dueDate,
          assignedTo: 'Equipe',
          priority: t.priority,
          isOverdue: t.dueDate < dateFilter
        }));

      // Adicionar UMA tarefa de exemplo para clientes ATIVOS que não têm tarefas hoje
      // Isso ajuda a Viktória a ver o card renderizado até ela criar as tarefas reais.
      const exampleTasks = [];
      if (localTasks.length === 0 && !status.isArchived && status.healthScore !== 'churn') {
        exampleTasks.push({
          id: client.id + 999,
          title: `PAUTA EXEMPLO: ${client.name}`,
          status: 'Todo',
          dueDate: dateFilter,
          assignedTo: 'Sistema',
          priority: '2',
          isExample: true
        });
      }

      const allTasks = [...localTasks, ...exampleTasks];

      return {
        ...client,
        squad,
        healthScore: status.healthScore || 'healthy',
        isArchived: status.isArchived || false,
        stats: {
          total: allTasks.length,
          completed: 0,
          delayed: localTasks.filter(t => t.isOverdue).length
        },
        dailyTasks: allTasks.filter(t => t.dueDate === dateFilter),
        pendingTasks: allTasks
      };
    });

    return NextResponse.json({ 
      portfolio: enrichedPortfolio,
      squadNames: db.squads?.map((s: any) => s.name) || [],
      lastSync: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('[Portfolio API] Erro:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
