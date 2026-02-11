import { readFileSync, readdirSync } from 'fs'
import { join } from 'path'

function scanDirectory(dir: string, pattern: RegExp) {
    const files = readdirSync(dir, { withFileTypes: true })
    const matches: string[] = []

    for (const file of files) {
        const fullPath = join(dir, file.name)

        if (file.isDirectory()) {
            if (!file.name.startsWith('.') && file.name !== 'node_modules') {
                matches.push(...scanDirectory(fullPath, pattern))
            }
        } else if (file.name.endsWith('.ts') || file.name.endsWith('.tsx')) {
            const content = readFileSync(fullPath, 'utf-8')
            if (pattern.test(content)) {
                matches.push(fullPath)
            }
        }
    }

    return matches
}

console.log('🔍 检查是否还有 vec0 相关代码...\n')

const patterns = [
    { name: 'vec0', regex: /vec0/gi },
    { name: 'vec_', regex: /vec_[a-z]+/gi },
    { name: 'USING vec', regex: /USING\s+vec/gi }
]

let foundIssues = false

for (const { name, regex } of patterns) {
    console.log(`检查 ${name}...`)
    const matches = scanDirectory('src', regex)

    if (matches.length > 0) {
        console.log(`❌ 发现 ${matches.length} 个文件还在使用:`)
        matches.forEach(file => console.log(`   - ${file}`))
        foundIssues = true
    } else {
        console.log(`✅ 未发现 ${name}`)
    }
    console.log('')
}

if (!foundIssues) {
    console.log('✅ 所有 vec0 相关代码已清理！')
} else {
    console.log('⚠️  请修复上述文件')
}
