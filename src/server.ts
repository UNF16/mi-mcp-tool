import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createOctokit } from './clients/octokit';
import { GetRepositorySchema } from './schemas/get-repository.schema';
import { getRepositoryHandler } from './handlers/get-repository.handler';

async function main() {
  // PASO 1: Crear el servidor
  const server = new McpServer({
	name: 'mi-mcp-tool',
	version: '1.0.0',
  });
 
  // PASO 2: Crear el cliente de Octokit
  const octokit = createOctokit();
 
  // PASO 3: Registrar la tool
  server.registerTool(
	'get_repository',
	{
  	description: 'Obtiene información detallada de un repositorio de GitHub. Requiere owner (usuario u organización) y repo (nombre del repositorio).',
  	inputSchema: GetRepositorySchema.shape,
	},
	async (input) => {
  	const result = await getRepositoryHandler(input, octokit);
  	return {
    	content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
    	isError: result.isError,
  	};
	}
  );
 
  console.error('Server MCP iniciado con tool: get_repository');
 
  // PASO 4: Conectar transporte
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
 
main().catch((err) => {
  console.error('Error fatal:', err);
  process.exit(1);
});
