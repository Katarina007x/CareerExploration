// 职业方向探索系统 - 方案A 改进版
// 新计分规则系统 + 38个岗位库

const DEBUG_MODE = true;

function debugLog(message, data = null) {
    if (DEBUG_MODE) {
        console.log(`[DEBUG] ${message}`, data || '');
    }
}

const originalLog = console.log;
console.log = function(...args) {
    originalLog.apply(console, ['[职业探索]', ...args]);
};

// ==================== 新计分规则系统 ====================
const SCORING_RULES = {
    // 1. 时间-行业匹配表
    timeIndustryMatch: {
        'tech-internet': { 20: 10, 40: 50, 50: 70, 60: 90 },
        'finance': { 20: 5, 40: 45, 50: 70, 60: 95 },
        'consulting': { 20: 15, 40: 60, 50: 80, 60: 95 },
        'education': { 20: 70, 40: 85, 50: 60, 60: 20 },
        'healthcare': { 20: 50, 40: 80, 50: 70, 60: 40 },
        'creative-media': { 20: 75, 40: 75, 50: 65, 60: 50 }
    },

    // 2. 位置-行业调整
    locationAdjust: {
        'tech-internet': { beijing: 10, 'new-tier': 0, hometown: -15, remote: 8, flexible: 0 },
        'finance': { beijing: 15, 'new-tier': -8, hometown: -25, remote: -10, flexible: -5 },
        'consulting': { beijing: 12, 'new-tier': 5, hometown: -10, remote: 0, flexible: 2 },
        'education': { beijing: 0, 'new-tier': 5, hometown: 0, remote: 10, flexible: 5 },
        'healthcare': { beijing: 5, 'new-tier': 0, hometown: 0, remote: -5, flexible: -5 },
        'creative-media': { beijing: 15, 'new-tier': 8, hometown: -10, remote: 10, flexible: 8 }
    },

    // 3. 薪资-行业调整
    salaryAdjust: {
        'tech-internet': { 5000: -20, 8000: -5, 12000: 5, 18000: 8 },
        'finance': { 5000: -30, 8000: -10, 12000: 8, 18000: 15 },
        'consulting': { 5000: -20, 8000: -5, 12000: 10, 18000: 12 },
        'education': { 5000: 15, 8000: 10, 12000: -5, 18000: -25 },
        'healthcare': { 5000: 5, 8000: 10, 12000: 5, 18000: -5 },
        'creative-media': { 5000: 8, 8000: 5, 12000: 0, 18000: -10 }
    },

    // 4. 优势相关度
    strengthRelevance: {
        'technical': {
            'tech-internet:tech-development': 25, 'tech-internet:product-management': 12,
            'tech-internet:data-analysis': 12, 'education:tech-development': 12,
            'healthcare:data-analysis': 5, 'default': 1
        },
        'analytical': {
            'tech-internet:data-analysis': 25, 'finance:data-analysis': 25, 'consulting:data-analysis': 25,
            'tech-internet:product-management': 12, 'education:data-analysis': 12, 'default': 1
        },
        'creative': {
            'creative-media:product-management': 25, 'creative-media:marketing': 25,
            'tech-internet:marketing': 12, 'education:product-management': 12, 'default': 1
        },
        'communication': {
            'product-management': 12, 'marketing': 12, 'sales-business': 25, 'consulting:any': 25, 'default': 5
        },
        'leadership': {
            'product-management': 10, 'operations': 12, 'sales-business': 10, 'consulting': 10, 'default': 3
        },
        'organizational': {
            'operations': 20, 'product-management': 10, 'sales-business': 12, 'default': 3
        }
    },

    // 5. 环境偏好匹配
    environmentMatch: {
        'dynamic': {
            'tech-internet': 20, 'creative-media': 20, 'consulting': 12, 'finance': 6, 'healthcare': 6, 'education': -8
        },
        'stable': {
            'education': 20, 'healthcare': 20, 'finance': 12, 'consulting': -8, 'creative-media': -8, 'tech-internet': -8
        },
        'team': {
            'consulting': 15, 'tech-internet': 10, 'education': 10, 'healthcare': 10, 'finance': 10, 'creative-media': 5
        },
        'independent': {
            'tech-internet': 12, 'creative-media': 15, 'consulting': 5, 'defaultother': 5
        }
    },

    // 6. 价值观匹配
    valueMatch: {
        'growth': { 'tech-internet': 12, 'consulting': 10, 'finance': 8, 'education': 4, 'healthcare': 6, 'creative-media': 8 },
        'balance': { 'education': 15, 'healthcare': 12, 'finance': 4, 'tech-internet': 2, 'consulting': -5, 'creative-media': 8 },
        'impact': { 'healthcare': 15, 'education': 15, 'consulting': 10, 'tech-internet': 8, 'creative-media': 8, 'finance': 2 },
        'income': { 'finance': 15, 'tech-internet': 12, 'consulting': 12, 'creative-media': 5, 'education': -5, 'healthcare': 6 },
        'autonomy': { 'creative-media': 15, 'tech-internet': 10, 'education': 8, 'healthcare': 6, 'finance': 3, 'consulting': 4 },
        'stability': { 'finance': 15, 'education': 15, 'healthcare': 12, 'tech-internet': 2, 'consulting': 0, 'creative-media': 3 }
    },

    // 7. 行业-职能组合得分
    combinationScore: {
        'tech-internet:product-management': 25,
        'tech-internet:tech-development': 28,
        'tech-internet:data-analysis': 24,
        'tech-internet:marketing': 18,
        'tech-internet:sales-business': 16,
        'tech-internet:operations': 14,
        'finance:data-analysis': 26,
        'finance:product-management': 20,
        'finance:operations': 18,
        'finance:marketing': 12,
        'finance:sales-business': 14,
        'consulting:data-analysis': 22,
        'consulting:product-management': 20,
        'consulting:operations': 18,
        'consulting:marketing': 12,
        'education:product-management': 16,
        'education:tech-development': 16,
        'education:data-analysis': 12,
        'education:marketing': 10,
        'education:operations': 14,
        'healthcare:product-management': 16,
        'healthcare:data-analysis': 16,
        'healthcare:tech-development': 14,
        'healthcare:operations': 14,
        'healthcare:marketing': 10,
        'healthcare:sales-business': 12,
        'creative-media:product-management': 18,
        'creative-media:marketing': 20,
        'creative-media:tech-development': 16,
        'creative-media:data-analysis': 12,
        'creative-media:operations': 12,
        'default': 8
    }
};

// ==================== 新计分函数 ====================
function calculateMatchScore(industry, func, strengths, preferences, constraints) {
    let score = 40; // 新基础分
    
    // 1. 硬约束匹配 (时间、地点、薪资)
    let constraintScore = SCORING_RULES.timeIndustryMatch[industry]?.[constraints.time] || 50;
    constraintScore = Math.max(-10, Math.min(30, constraintScore)); // 限制在 -10 ~ 30
    score += constraintScore;
    
    // 位置调整
    let locationAdj = SCORING_RULES.locationAdjust[industry]?.[constraints.location] || 0;
    score += locationAdj;
    
    // 薪资调整
    let salaryAdj = SCORING_RULES.salaryAdjust[industry]?.[constraints.financial] || 0;
    score += salaryAdj;
    
    // 2. 优势领域匹配
    let strengthScore = 0;
    strengths.forEach(strength => {
        const combo = `${industry}:${func}`;
        const match = SCORING_RULES.strengthRelevance[strength]?.[combo] 
                   || SCORING_RULES.strengthRelevance[strength]?.['default'] 
                   || 1;
        strengthScore += match;
    });
    strengthScore = Math.min(85, strengthScore); // 上限85
    score += strengthScore;
    
    // 3. 环境偏好匹配
    let envScore = 0;
    preferences.environment.forEach(env => {
        const match = SCORING_RULES.environmentMatch[env]?.[industry] || 5;
        envScore += match;
    });
    envScore = Math.max(-10, Math.min(40, envScore)); // -10 ~ 40
    score += envScore;
    
    // 4. 价值观匹配
    let valueScore = 0;
    preferences.values.forEach(value => {
        const match = SCORING_RULES.valueMatch[value]?.[industry] || 3;
        valueScore += match;
    });
    valueScore = Math.max(-5, Math.min(40, valueScore)); // -5 ~ 40
    score += valueScore;
    
    // 5. 行业-职能组合
    const comboKey = `${industry}:${func}`;
    const comboScore = SCORING_RULES.combinationScore[comboKey] || SCORING_RULES.combinationScore['default'];
    score += comboScore;
    
    // 6. 微小随机波动 (±2分)
    score += Math.random() * 4 - 2;
    
    // 范围限制: 15 - 98分
    return Math.max(15, Math.min(98, Math.round(score)));
}

// ==================== 全局状态 ====================
const careerState = {
    currentStep: 0,
    totalSteps: 7,
    data: {
        constraints: {
            time: null,
            location: null,
            financial: null
        },
        strengths: [],
        preferences: {
            environment: [],
            values: []
        },
        direction: {
            industry: null,
            function: null
        },
        evaluation: [],
        recommendations: []
    },
    saved: false
};

// ==================== 38个岗位库（完整版） ====================
const CAREER_POSITIONS = {
    'tech-internet': {
        'product-management': [
            {
                title: '互联网产品经理',
                description: '负责互联网产品的规划、设计和迭代，需要用户研究、需求分析和项目管理能力',
                tags: ['互联网', '产品', '高成长'],
                skills: ['产品思维', '用户研究', '数据分析', '项目管理'],
                growth: '高'
            },
            {
                title: '产品运营专员',
                description: '负责产品上线后的运营工作，包括用户增长、活跃度提升和数据分析',
                tags: ['运营', '数据分析', '用户增长'],
                skills: ['数据分析', '运营策划', '用户沟通'],
                growth: '中高'
            }
        ],
        'tech-development': [
            {
                title: '前端开发工程师',
                description: '负责网站和移动端应用的前端开发，需要HTML/CSS/JavaScript技能',
                tags: ['前端', '开发', '技术'],
                skills: ['HTML/CSS', 'JavaScript', 'React/Vue', '响应式设计'],
                growth: '高'
            },
            {
                title: '后端开发工程师',
                description: '负责服务器端逻辑和数据库设计，需要Java/Python/Go等编程技能',
                tags: ['后端', '开发', '架构'],
                skills: ['Java/Python', '数据库设计', '系统架构', 'API设计'],
                growth: '高'
            }
        ],
        'data-analysis': [
            {
                title: '数据分析师',
                description: '负责业务数据的收集、分析和洞察，支持业务决策',
                tags: ['数据', '分析', '商业'],
                skills: ['SQL', 'Python', '统计学', '数据可视化'],
                growth: '中高'
            }
        ],
        'marketing': [
            {
                title: '数字营销专员',
                description: '负责互联网产品的数字营销和推广',
                tags: ['营销', '数字', '推广'],
                skills: ['市场分析', '内容创作', '社交媒体', '数据分析'],
                growth: '中高'
            }
        ],
        'sales-business': [
            {
                title: '科技互联网销售经理',
                description: '负责B2B/B2C产品的销售拓展、客户管理和销售团队管理',
                tags: ['销售', '客户开发', '团队管理'],
                skills: ['销售谈判', '客户获取', '销售策略', '数据分析'],
                growth: '中高'
            }
        ],
        'operations': [
            {
                title: '科技运营经理',
                description: '负责产品运营、用户增长、数据优化',
                tags: ['运营', '增长', '优化'],
                skills: ['数据分析', '用户增长策略', '流程优化', '项目管理'],
                growth: '中高'
            }
        ]
    },
    'finance': {
        'data-analysis': [
            {
                title: '金融数据分析师',
                description: '负责金融市场数据的分析和建模，支持投资决策',
                tags: ['金融', '数据', '分析'],
                skills: ['金融知识', '数据分析', '风险建模', '报告撰写'],
                growth: '中高'
            }
        ],
        'product-management': [
            {
                title: '金融产品经理',
                description: '负责金融产品的设计和开发',
                tags: ['金融', '产品', '风险'],
                skills: ['金融知识', '产品设计', '风险管理', '合规'],
                growth: '中高'
            }
        ],
        'sales-business': [
            {
                title: '金融产品销售/投资顾问',
                description: '向客户推销金融产品，如基金、保险、理财产品',
                tags: ['销售', '金融', '客户服务'],
                skills: ['金融知识', '客户沟通', '销售技巧', '合规知识'],
                growth: '中高'
            }
        ],
        'operations': [
            {
                title: '金融风险/合规管理',
                description: '管理金融产品风险、确保监管合规',
                tags: ['风险', '合规', '管理'],
                skills: ['风险分析', '金融知识', '流程管理', '合规知识'],
                growth: '中高'
            }
        ],
        'marketing': [
            {
                title: '金融市场营销/品牌',
                description: '金融机构的品牌建设、市场推广、投资者关系',
                tags: ['营销', '品牌', '金融'],
                skills: ['市场策划', '金融知识', '品牌管理', '内容创作'],
                growth: '中'
            }
        ]
    },
    'consulting': {
        'data-analysis': [
            {
                title: '咨询顾问',
                description: '为客户提供专业分析和战略建议，解决业务问题',
                tags: ['咨询', '分析', '战略'],
                skills: ['问题解决', '逻辑思维', '沟通表达', '行业知识'],
                growth: '中高'
            }
        ],
        'product-management': [
            {
                title: '咨询项目经理',
                description: '负责咨询项目的规划、执行和交付',
                tags: ['咨询', '项目', '管理'],
                skills: ['项目管理', '客户沟通', '团队协调', '报告撰写'],
                growth: '中高'
            }
        ],
        'operations': [
            {
                title: '咨询项目管理',
                description: '管理咨询项目执行、时间成本控制、客户关系维护',
                tags: ['项目', '咨询', '执行'],
                skills: ['项目管理', '客户沟通', '团队协调', '交付管理'],
                growth: '中高'
            }
        ]
    },
    'education': {
        'product-management': [
            {
                title: '教育产品经理',
                description: '负责教育产品的设计和开发，关注学习效果和用户体验',
                tags: ['教育', '产品', '学习'],
                skills: ['教育理解', '产品设计', '用户研究', '项目管理'],
                growth: '中'
            }
        ],
        'tech-development': [
            {
                title: '教育技术工程师',
                description: '负责教育技术平台的开发和维护',
                tags: ['教育', '技术', '开发'],
                skills: ['编程', '系统设计', '教育技术', '用户体验'],
                growth: '中高'
            }
        ],
        'marketing': [
            {
                title: '教育市场营销',
                description: '教育机构品牌建设、招生推广、市场活动策划',
                tags: ['教育', '营销', '推广'],
                skills: ['市场策划', '品牌管理', '内容创作', '渠道管理'],
                growth: '中'
            }
        ],
        'data-analysis': [
            {
                title: '教育数据分析',
                description: '分析学生学习数据、教学效果评估、课程优化建议',
                tags: ['教育', '数据', '分析'],
                skills: ['数据分析', '统计学', '教育理解', '报告撰写'],
                growth: '中'
            }
        ],
        'operations': [
            {
                title: '教育项目管理',
                description: '管理教育项目、学生体验、课程运营',
                tags: ['教育', '项目', '运营'],
                skills: ['项目管理', '学生沟通', '流程优化', '数据跟踪'],
                growth: '中'
            }
        ]
    },
    'healthcare': {
        'data-analysis': [
            {
                title: '医疗数据分析师',
                description: '分析医疗健康数据，支持医疗决策和健康管理',
                tags: ['医疗', '数据', '健康'],
                skills: ['数据分析', '医疗知识', '统计学', '报告撰写'],
                growth: '中高'
            }
        ],
        'product-management': [
            {
                title: '医疗产品经理',
                description: '负责医疗健康产品的设计和开发',
                tags: ['医疗', '产品', '健康'],
                skills: ['医疗知识', '产品设计', '法规合规', '用户研究'],
                growth: '中高'
            }
        ],
        'tech-development': [
            {
                title: '医疗技术开发工程师',
                description: '医疗科技产品（医疗器械、健康APP）的技术开发',
                tags: ['医疗', '技术', '开发'],
                skills: ['编程', '医疗知识', '系统设计', '医疗标准'],
                growth: '中高'
            }
        ],
        'marketing': [
            {
                title: '医疗市场营销',
                description: '医疗产品或服务的市场推广、科普传播',
                tags: ['医疗', '营销', '科普'],
                skills: ['医疗知识', '市场策划', '内容创作', '沟通'],
                growth: '中'
            }
        ],
        'sales-business': [
            {
                title: '医疗/健康销售咨询',
                description: '销售医疗产品、健康服务，进行客户咨询',
                tags: ['医疗', '销售', '咨询'],
                skills: ['医疗知识', '客户沟通', '销售技巧', '信息整理'],
                growth: '中'
            }
        ],
        'operations': [
            {
                title: '医疗质量管理',
                description: '医疗机构运营、流程管理、质量保证',
                tags: ['医疗', '质量', '运营'],
                skills: ['流程管理', '数据分析', '团队协调', '医疗知识'],
                growth: '中'
            }
        ]
    },
    'creative-media': {
        'product-management': [
            {
                title: '创意产品经理',
                description: '负责创意类产品的设计和开发，关注用户体验和创意表达',
                tags: ['创意', '产品', '设计'],
                skills: ['创意设计', '用户研究', '产品思维', '沟通协调'],
                growth: '中'
            }
        ],
        'tech-development': [
            {
                title: '游戏开发工程师',
                description: '负责游戏的设计和开发，需要创意和技术结合',
                tags: ['游戏', '开发', '创意'],
                skills: ['游戏引擎', '编程', '游戏设计', '团队协作'],
                growth: '中高'
            }
        ],
        'marketing': [
            {
                title: '内容策划专员',
                description: '负责创意内容的策划和制作',
                tags: ['内容', '创意', '策划'],
                skills: ['内容创作', '创意策划', '社交媒体', '视觉设计'],
                growth: '中'
            }
        ],
        'sales-business': [
            {
                title: '创意媒体商务/广告销售',
                description: '销售广告位、创意服务、内容合作',
                tags: ['销售', '媒体', '商务'],
                skills: ['销售谈判', '媒体认知', '合作协商', '创意理解'],
                growth: '中'
            }
        ],
        'data-analysis': [
            {
                title: '创意媒体数据分析',
                description: '分析内容数据、用户行为、推荐算法优化',
                tags: ['数据', '创意', '分析'],
                skills: ['数据分析', '统计学', '用户研究', '可视化'],
                growth: '中高'
            }
        ],
        'operations': [
            {
                title: '创意媒体运营',
                description: '内容运营、社区管理、用户增长',
                tags: ['运营', '内容', '社区'],
                skills: ['内容运营', '社区管理', '用户增长', '数据分析'],
                growth: '中'
            }
        ]
    }
};

// DOM元素缓存
const elements = {
    // 进度相关
    progressBar: document.getElementById('progressBar'),
    progressSteps: document.querySelectorAll('.progress-step'),
    currentStep: document.getElementById('currentStep'),
    
    // 导航按钮
    prevBtn: document.getElementById('prevBtn'),
    nextBtn: document.getElementById('nextBtn'),
    startBtn: document.getElementById('startBtn'),
    
    // 步骤容器
    steps: document.querySelectorAll('.step'),
    stepContainer: document.querySelector('.step-container'),
    
    // 表单元素
    timeConstraint: document.getElementById('timeConstraintInput'),
    locationConstraint: document.getElementById('locationConstraintInput'),
    financialConstraint: document.getElementById('financialConstraintInput'),
    
    // 技能选择
    skillsCheckboxes: document.querySelectorAll('#skillsInput input[type="checkbox"]'),
    skillsCount: document.getElementById('skillsCount'),
    
    // 偏好选择
    environmentCheckboxes: document.querySelectorAll('#environmentInput input[type="checkbox"]'),
    valuesCheckboxes: document.querySelectorAll('#valuesInput input[type="checkbox"]'),
    
    // 方向选择
    industrySelector: document.getElementById('industrySelector'),
    functionSelector: document.getElementById('functionSelector'),
    
    // 计算状态
    calculationText: document.getElementById('calculationText'),
    directionResult: document.getElementById('directionResult'),
    
    // 评估结果
    evaluationResults: document.getElementById('evaluationResults'),
    
    // 结果展示
    profileSummary: document.getElementById('profileSummary'),
    recommendedDirections: document.getElementById('recommendedDirections'),
    actionSteps: document.getElementById('actionSteps'),
    
    // 保存状态
    saveStatus: document.getElementById('saveStatus')
};

// 初始化函数
function init() {
    // 加载保存的数据
    loadSavedData();
    
    // 绑定事件监听器
    bindEvents();
    
    // 更新UI状态
    updateUI();
    
    // 初始化技能选择计数器
    updateSkillsCounter();
    
    // 初始化复选框选中状态
    initCheckboxSelection();
    
     // 检查元素引用
    console.log('evaluationResults元素:', elements.evaluationResults);
    if (!elements.evaluationResults) {
        console.error('无法找到evaluationResults元素！');
        // 尝试重新获取
        elements.evaluationResults = document.getElementById('evaluationResults');
        console.log('重新获取后:', elements.evaluationResults);
    }

    console.log('职业方向探索系统已初始化');

      // 紧急修复：确保所有元素都存在
    setTimeout(() => {
        debugLog('紧急修复：检查所有元素');
        
        // 重新获取可能缺失的元素
        if (!elements.evaluationResults) {
            elements.evaluationResults = document.getElementById('evaluationResults');
            debugLog('重新获取evaluationResults:', elements.evaluationResults);
        }
        
        if (!elements.directionResult) {
            elements.directionResult = document.getElementById('directionResult');
            debugLog('重新获取directionResult:', elements.directionResult);
        }
        
        // 检查步骤五的HTML容器
        const evaluationContainer = document.getElementById('evaluationResults');
        if (!evaluationContainer) {
            console.error('严重错误：找不到evaluationResults容器！');
            console.error('页面HTML中必须有<div id="evaluationResults">元素');
            
            // 尝试创建容器（紧急修复）
            const step5 = document.querySelector('[data-step="5"]');
            if (step5) {
                const newContainer = document.createElement('div');
                newContainer.id = 'evaluationResults';
                newContainer.className = 'evaluation-results';
                newContainer.innerHTML = '<p style="color:red">容器已自动创建，请检查HTML</p>';
                step5.querySelector('.info-card').appendChild(newContainer);
                elements.evaluationResults = newContainer;
                console.warn('已自动创建evaluationResults容器');
            }
        }
    }, 1000);
}

// 绑定事件监听器
function bindEvents() {
    // 导航按钮
    elements.prevBtn.addEventListener('click', goToPreviousStep);
    elements.nextBtn.addEventListener('click', goToNextStep);
    elements.startBtn.addEventListener('click', startExploration);
    
    // 进度步骤点击（禁用）
    elements.progressSteps.forEach(step => {
        step.addEventListener('click', (e) => {
            e.preventDefault();
            showNotification('请按顺序完成步骤，不可跳转', 'warning');
        });
    });
    
    // 表单输入变化
    elements.timeConstraint.addEventListener('change', saveConstraints);
    elements.locationConstraint.addEventListener('change', saveConstraints);
    elements.financialConstraint.addEventListener('change', saveConstraints);
    
    // 技能选择限制（最多3个）
    elements.skillsCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', handleSkillSelection);
    });
    
    // 偏好选择 - 环境偏好
    elements.environmentCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', savePreferences);
    });
    
    // 价值观选择器事件（如果存在）
    document.querySelectorAll('.value-selector').forEach(select => {
        select.addEventListener('change', handleValueSelection);
    });
    
    // 方向选择 - 多选限制
    document.querySelectorAll('#industrySelector input[type="checkbox"]').forEach(checkbox => {
    checkbox.addEventListener('change', handleIndustrySelection);
});

    document.querySelectorAll('#functionSelector input[type="checkbox"]').forEach(checkbox => {
    checkbox.addEventListener('change', handleFunctionSelection);
});

    
    // 页面加载完成
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
            document.body.classList.add('loaded');
        }, 100);
    });
}

// 初始化复选框选中状态
function initCheckboxSelection() {
    // 为所有复选框添加选中状态处理
    document.querySelectorAll('.checkbox-item input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const parent = this.closest('.checkbox-item');
            if (this.checked) {
                parent.classList.add('selected');
            } else {
                parent.classList.remove('selected');
            }
        });
        
        // 初始化选中状态
        if (checkbox.checked) {
            checkbox.closest('.checkbox-item').classList.add('selected');
        }
    });
}

// 更新技能选择计数器
function updateSkillsCounter() {
    const selectedCount = Array.from(elements.skillsCheckboxes).filter(cb => cb.checked).length;
    elements.skillsCount.textContent = selectedCount;
    
    // 更新计数器样式
    const counter = document.querySelector('.selection-counter');
    if (selectedCount > 0) {
        counter.classList.add('active');
    } else {
        counter.classList.remove('active');
    }
}

// 处理技能选择（限制最多3个）
function handleSkillSelection(e) {
    const checkbox = e.target;
    const selectedCount = Array.from(elements.skillsCheckboxes).filter(cb => cb.checked).length;
    
    if (checkbox.checked && selectedCount > 3) {
        checkbox.checked = false;
        checkbox.closest('.checkbox-item').classList.remove('selected');
        showNotification('最多只能选择3个优势领域', 'warning');
        return;
    }
    
    // 更新选中状态
    const parent = checkbox.closest('.checkbox-item');
    if (checkbox.checked) {
        parent.classList.add('selected');
    } else {
        parent.classList.remove('selected');
    }
    
    updateSkillsCounter();
    saveStrengths();
}

// 处理行业选择（限制最多2个）
function handleIndustrySelection(e) {
    const checkbox = e.target;
    const industryCheckboxes = document.querySelectorAll('#industrySelector input[type="checkbox"]');
    const selectedCount = Array.from(industryCheckboxes).filter(cb => cb.checked).length;
    
    if (checkbox.checked && selectedCount > 2) {
        checkbox.checked = false;
        checkbox.closest('.checkbox-item').classList.remove('selected');
        showNotification('最多只能选择2个行业', 'warning');
        return;
    }
    
    // 更新选中状态
    const parent = checkbox.closest('.checkbox-item');
    if (checkbox.checked) {
        parent.classList.add('selected');
    } else {
        parent.classList.remove('selected');
    }
    
    // 保存方向选择
    saveDirectionSelection();
}

// 处理职能选择（限制最多2个）
function handleFunctionSelection(e) {
    const checkbox = e.target;
    const functionCheckboxes = document.querySelectorAll('#functionSelector input[type="checkbox"]');
    const selectedCount = Array.from(functionCheckboxes).filter(cb => cb.checked).length;
    
    if (checkbox.checked && selectedCount > 2) {
        checkbox.checked = false;
        checkbox.closest('.checkbox-item').classList.remove('selected');
        showNotification('最多只能选择2个职能', 'warning');
        return;
    }
    
    // 更新选中状态
    const parent = checkbox.closest('.checkbox-item');
    if (checkbox.checked) {
        parent.classList.add('selected');
    } else {
        parent.classList.remove('selected');
    }
    
    // 保存方向选择
    saveDirectionSelection();
}

// 保存方向选择
function saveDirectionSelection() {
    debugLog('saveDirectionSelection被调用');
    const industryCheckboxes = document.querySelectorAll('#industrySelector input[type="checkbox"]');
    const functionCheckboxes = document.querySelectorAll('#functionSelector input[type="checkbox"]');
    
    debugLog('行业复选框数量:', industryCheckboxes.length);
    debugLog('职能复选框数量:', functionCheckboxes.length);

    const selectedIndustries = Array.from(industryCheckboxes)
        .filter(cb => cb.checked)
        .map(cb => cb.value);
    
    const selectedFunctions = Array.from(functionCheckboxes)
        .filter(cb => cb.checked)
        .map(cb => cb.value);
    
    // 保存所有选择的行业和职能
    careerState.data.direction = {
        industry: selectedIndustries[0] || null,  // 使用第一个选择进行计算
        function: selectedFunctions[0] || null,   // 使用第一个选择进行计算
        allIndustries: selectedIndustries,        // 保存所有选择
        allFunctions: selectedFunctions           // 保存所有选择
    };
    
    // 重置评估结果（防止重复计算时使用旧数据）
    careerState.data.evaluation = [];
    
    // 更新选择计数器
    document.getElementById('industryCount').textContent = selectedIndustries.length;
    document.getElementById('functionCount').textContent = selectedFunctions.length;
    
    // 如果有选择，显示计算状态
    if (selectedIndustries.length > 0 && selectedFunctions.length > 0) {
        // 先隐藏可能存在的旧对号
        updateCalculationStatus('hidden');
        
        // 短暂延迟后开始计算（让UI有时间更新）
        setTimeout(() => {
            document.getElementById('calculationStatus').style.display = 'flex';
            showCalculationStatus();
            
            // 模拟计算过程
            setTimeout(() => {
                generateDirectionResults();
            }, 1500);
        }, 100);
    }
}

// 保存硬约束
function saveConstraints() {
    careerState.data.constraints = {
        time: elements.timeConstraint.value,
        location: elements.locationConstraint.value,
        financial: elements.financialConstraint.value
    };
    
    saveToLocalStorage();
    validateCurrentStep();
}

// 保存优势领域
function saveStrengths() {
    careerState.data.strengths = Array.from(elements.skillsCheckboxes)
        .filter(cb => cb.checked)
        .map(cb => cb.value);
    
    saveToLocalStorage();
    validateCurrentStep();
}

// 处理价值观选择（防止重复选择）
function handleValueSelection() {
    const valueSelectors = document.querySelectorAll('.value-selector');
    const selectedValues = new Set();
    
    // 收集已选值
    valueSelectors.forEach(select => {
        if (select.value) {
            selectedValues.add(select.value);
        }
    });
    
    // 禁用已选选项（除了当前选择）
    valueSelectors.forEach(currentSelect => {
        const currentValue = currentSelect.value;
        
        valueSelectors.forEach(otherSelect => {
            if (otherSelect !== currentSelect) {
                Array.from(otherSelect.options).forEach(option => {
                    if (option.value && option.value !== '') {
                        if (selectedValues.has(option.value) && option.value !== otherSelect.value) {
                            option.disabled = true;
                            option.style.display = 'none';
                        } else {
                            option.disabled = false;
                            option.style.display = '';
                        }
                    }
                });
            }
        });
    });
    
    // 更新计数器
    const selectedCount = Array.from(valueSelectors).filter(s => s.value).length;
    document.getElementById('valuesCount').textContent = selectedCount;
    
    // 保存偏好
    savePreferences();
}

// 修改savePreferences函数
function savePreferences() {
    const valueSelectors = document.querySelectorAll('.value-selector');
    const sortedValues = [];
    
    valueSelectors.forEach(select => {
        if (select.value) {
            sortedValues.push({
                value: select.value,
                rank: parseInt(select.dataset.rank)
            });
        }
    });
    
    careerState.data.preferences = {
        environment: Array.from(elements.environmentCheckboxes)
            .filter(cb => cb.checked)
            .map(cb => cb.value),
        values: sortedValues.sort((a, b) => a.rank - b.rank).map(item => item.value)
    };
    
    saveToLocalStorage();
    validateCurrentStep();
}

// 显示计算状态
function showCalculationStatus() {
    // 更新为加载状态
    updateCalculationStatus('loading');
    
    // 模拟计算过程
    let progress = 0;
    const interval = setInterval(() => {
        progress += 20;
        if (progress <= 100) {
            const calculationText = document.getElementById('calculationText');
            if (calculationText) {
                calculationText.textContent = `正在计算匹配度... ${progress}%`;
            }
        } else {
            clearInterval(interval);
            // 计算完成后更新为完成状态
            updateCalculationStatus('complete');
        }
    }, 300);
}

// 更新计算状态显示
function updateCalculationStatus(status) {
    const calculationStatus = document.getElementById('calculationStatus');
    if (!calculationStatus) return;
    
    const loadingSpinner = calculationStatus.querySelector('.loading-spinner');
    const calculationText = calculationStatus.querySelector('#calculationText');
    
    // 移除所有现有的对号
    const existingCheckmarks = calculationStatus.querySelectorAll('.checkmark');
    existingCheckmarks.forEach(checkmark => checkmark.remove());
    
    if (status === 'loading') {
        // 显示加载状态
        calculationStatus.style.display = 'flex';
        if (loadingSpinner) loadingSpinner.style.display = 'block';
        if (calculationText) calculationText.textContent = '正在分析你的选择...';
    } else if (status === 'complete') {
        // 显示完成状态（对号）
        calculationStatus.style.display = 'flex';
        if (loadingSpinner) loadingSpinner.style.display = 'none';
        if (calculationText) calculationText.textContent = '计算完成！';
        
        // 创建对号（使用页面主色调）
        const checkmark = document.createElement('div');
        checkmark.className = 'checkmark';
        checkmark.innerHTML = '<i class="fas fa-check-circle"></i>';
        checkmark.style.cssText = `
            font-size: 40px;
            color: var(--color-primary);
            margin-bottom: 10px;
            animation: checkmarkAppear 0.5s ease;
        `;
        calculationStatus.insertBefore(checkmark, calculationStatus.firstChild);
    } else if (status === 'hidden') {
        // 隐藏计算状态
        calculationStatus.style.display = 'none';
    }
}

// 生成方向结果 - 支持多选并生成3个匹配方向
function generateDirectionResults() {
    debugLog('generateDirectionResults被调用');
    debugLog('当前方向数据:', careerState.data.direction);
    debugLog('优势领域:', careerState.data.strengths);
    debugLog('偏好:', careerState.data.preferences);

    const { allIndustries = [], allFunctions = [] } = careerState.data.direction;
    const strengths = careerState.data.strengths;
    const preferences = careerState.data.preferences;
    
    debugLog('所有选择的行业:', allIndustries);
    debugLog('所有选择的职能:', allFunctions);
    
    // 具体的职业岗位数据库
    // 使用全局的CAREER_POSITIONS数据库（已包含38个岗位）
    
    // 收集所有可能的匹配方向
    let allDirections = [];
    
    // 遍历所有选择的行业和职能组合
    allIndustries.forEach(industry => {
        allFunctions.forEach(func => {
            const positions = CAREER_POSITIONS[industry]?.[func];
            if (positions && positions.length > 0) {
                // 为每个岗位计算匹配分数（包含硬约束）
                positions.forEach(position => {
                    const matchScore = calculateMatchScore(industry, func, strengths, preferences, careerState.data.constraints);
                    allDirections.push({
                        ...position,
                        matchScore: matchScore,
                        industry: industry,
                        function: func,
                        matchReasons: generateMatchReasons(industry, func, strengths, preferences, careerState.data.constraints, matchScore)
                    });
                });
            } else {
                // 如果没有匹配的岗位，创建通用建议
                const matchScore = calculateMatchScore(industry, func, strengths, preferences, careerState.data.constraints);
                allDirections.push({
                    title: `${getIndustryName(industry)}${getFunctionName(func)}`,
                    description: '基于你的选择匹配的具体职业方向',
                    matchScore: matchScore,
                    tags: [getIndustryTag(industry), getFunctionTag(func), '具体岗位'],
                    skills: getRequiredSkills(industry, func),
                    growth: getGrowthPotential(industry, func),
                    industry: industry,
                    function: func,
                    matchReasons: generateMatchReasons(industry, func, strengths, preferences, careerState.data.constraints, matchScore)
                });
            }
        });
    });
    
    // 如果没有生成任何方向，添加默认建议
    if (allDirections.length === 0) {
        allDirections = [
            {
                title: '综合职业顾问',
                description: '基于你的多方面选择匹配的职业方向',
                matchScore: 75,
                tags: ['综合', '咨询', '发展'],
                skills: ['综合分析', '沟通表达', '学习能力', '问题解决'],
                growth: '中高',
                industry: 'general',
                function: 'consulting'
            },
            {
                title: '跨领域专家',
                description: '结合多个领域知识的复合型职业方向',
                matchScore: 70,
                tags: ['跨领域', '复合型', '创新'],
                skills: ['跨领域学习', '创新思维', '整合能力', '适应能力'],
                growth: '高',
                industry: 'general',
                function: 'innovation'
            },
            {
                title: '新兴岗位探索者',
                description: '关注行业趋势的新兴职业方向',
                matchScore: 65,
                tags: ['新兴', '趋势', '探索'],
                skills: ['快速学习', '趋势分析', '适应能力', '创新思维'],
                growth: '高',
                industry: 'general',
                function: 'emerging'
            }
        ];
    }
    
    // 按匹配分数排序，取前3个
    allDirections.sort((a, b) => b.matchScore - a.matchScore);
    const directions = allDirections.slice(0, 3);
    
    // 保存评估结果
    careerState.data.evaluation = directions;
    
    // 保存到本地存储
    saveToLocalStorage();

    // 如果当前在步骤四，生成评估页面但不自动跳转
    if (careerState.currentStep === 4) {
        // 生成评估页面
        generateEvaluationPage(directions);
        
        // 显示计算完成提示，让用户手动点击下一步
        showNotification('计算完成！请点击"下一步"查看匹配度评估', 'success');
        
        // 更新计算状态显示
        updateCalculationStatus('complete');
        
        // 确保下一步按钮可用
        setTimeout(() => {
            // 验证当前步骤，确保下一步按钮可用
            validateCurrentStep();
        }, 500);
    }
    
    debugLog('生成的3个匹配方向:', directions);
}


// 生成结果页面
function generateResultPage() {
    // 生成个人画像
    generateProfileSummary();
    
    // 生成推荐方向
    generateRecommendations();
    
    // 生成行动计划
    generateActionPlan();
}

// 生成个人画像
function generateProfileSummary() {
    const { constraints, strengths, preferences } = careerState.data;
    
    const profileItems = [
        {
            title: '职业约束',
            content: `时间投入：${getTimeLabel(constraints.time)}<br>
                      地点偏好：${getLocationLabel(constraints.location)}<br>
                      期望起薪：${getFinancialLabel(constraints.financial)}`
        },
        {
            title: '优势领域',
            content: strengths.map(s => getStrengthLabel(s)).join('、') || '尚未选择'
        },
        {
            title: '工作偏好',
            content: `环境：${preferences.environment.map(e => getEnvironmentLabel(e)).join('、') || '无'}<br>
                      价值观：${preferences.values.map(v => getValueLabel(v)).join('、') || '无'}`
        },
        {
            title: '职业方向',
            content: careerState.data.direction.industry && careerState.data.direction.function 
                ? `${getIndustryName(careerState.data.direction.industry)} - ${getFunctionName(careerState.data.direction.function)}`
                : '尚未选择'
        }
    ];
    
    const html = profileItems.map(item => `
        <div class="profile-item">
            <h4>${item.title}</h4>
            <p>${item.content}</p>
        </div>
    `).join('');
    
    elements.profileSummary.innerHTML = html;
}

// 生成推荐方向
function generateRecommendations() {
    const recommendations = careerState.data.recommendations;
    
    if (recommendations.length === 0) {
        elements.recommendedDirections.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-info-circle"></i>
                <p>请先完成前面的步骤以生成推荐方向</p>
            </div>
        `;
        return;
    }
    
    const html = recommendations.map(rec => `
        <div class="recommendation-card">
            <h4>${rec.title}</h4>
            <p>${rec.description}</p>
            <div class="recommendation-tags">
                ${rec.tags.map(tag => `<span>${tag}</span>`).join('')}
            </div>
            <div class="match-indicator">
                <span class="match-score ${getMatchClass(rec.matchScore)}">${rec.matchScore}% 匹配</span>
            </div>
        </div>
    `).join('');
    
    elements.recommendedDirections.innerHTML = html;
}

// 生成行动计划
function generateActionPlan() {
    const recommendations = careerState.data.recommendations;
    
    if (recommendations.length === 0) {
        elements.actionSteps.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-info-circle"></i>
                <p>请先完成前面的步骤以生成行动计划</p>
            </div>
        `;
        return;
    }
    
    const actionSteps = [
        {
            icon: 'fas fa-search',
            title: '行业研究',
            description: '深入了解目标行业的现状、趋势和关键公司'
        },
        {
            icon: 'fas fa-user-tie',
            title: '职业访谈',
            description: '联系相关领域的从业者，了解实际工作内容'
        },
        {
            icon: 'fas fa-graduation-cap',
            title: '技能提升',
            description: '根据目标方向的要求，制定学习计划'
        },
        {
            icon: 'fas fa-briefcase',
            title: '实习实践',
            description: '寻找相关实习或项目机会，积累实际经验'
        },
        {
            icon: 'fas fa-file-alt',
            title: '简历优化',
            description: '根据目标方向调整简历，突出相关技能和经验'
        }
    ];
    
    const html = actionSteps.map((step, index) => `
        <div class="action-step">
            <i class="${step.icon}"></i>
            <div class="action-step-content">
                <h4>步骤${index + 1}: ${step.title}</h4>
                <p>${step.description}</p>
            </div>
        </div>
    `).join('');
    
    elements.actionSteps.innerHTML = html;
}

// 步骤导航函数
function goToNextStep() {
    if (validateCurrentStep()) {
        if (careerState.currentStep < careerState.totalSteps - 1) {
            careerState.currentStep++;
            updateUI();
            
            // 如果是最后一步，生成结果
            if (careerState.currentStep === careerState.totalSteps - 1) {
                generateResultPage();
            }
        }
    }
}

function goToPreviousStep() {
    if (careerState.currentStep > 0) {
        careerState.currentStep--;
        updateUI();
    }
}

function startExploration() {
    careerState.currentStep = 1;
    updateUI();
}

// 验证当前步骤
function validateCurrentStep() {
    const step = careerState.currentStep;
    
    switch(step) {
        case 1: // 硬约束
            const constraints = careerState.data.constraints;
            if (!constraints.time || !constraints.location || !constraints.financial) {
                showNotification('请完成所有必填项', 'warning');
                return false;
            }
            break;
            
        case 2: // 优势领域
            if (careerState.data.strengths.length === 0) {
                showNotification('请至少选择一个优势领域', 'warning');
                return false;
            }
            break;
            
        case 4: // 职业方向
            const industryCheckboxes = document.querySelectorAll('#industrySelector input[type="checkbox"]:checked');
            const functionCheckboxes = document.querySelectorAll('#functionSelector input[type="checkbox"]:checked');
    
            if (industryCheckboxes.length === 0 || functionCheckboxes.length === 0) {
                showNotification('请至少选择1个行业和1个职能', 'warning');
            return false;
    }
    
    // 检查是否已经完成计算
    if (careerState.data.evaluation.length === 0) {
        showNotification('请等待计算完成', 'info');
        return false;
    }
    break;

    }
    
    return true;
}

// 更新UI状态
function updateUI() {
    debugLog('updateUI被调用，当前步骤:', careerState.currentStep);
    debugLog('步骤名称:', getStepName(careerState.currentStep));

    // 添加辅助函数获取步骤名称
    function getStepName(stepIndex) {
        const stepNames = [
            '欢迎页',
            '硬约束澄清',
            '优势领域选择',
            '工作偏好探索',
            '职业方向生成',
            '方向匹配度评估',
            '结果展示'
        ];
        return stepNames[stepIndex] || `未知步骤${stepIndex}`;
    }

    // 更新进度条
    const progressPercentage = ((careerState.currentStep + 1) / careerState.totalSteps) * 100;
    elements.progressBar.style.width = `${progressPercentage}%`;
    // 更新步骤指示器
    elements.currentStep.textContent = careerState.currentStep + 1;
    
    // 更新进度步骤
    elements.progressSteps.forEach((step, index) => {
        if (index < careerState.currentStep) {
            step.classList.add('completed');
            step.classList.remove('active');
        } else if (index === careerState.currentStep) {
            step.classList.add('active');
            step.classList.remove('completed');
        } else {
            step.classList.remove('active', 'completed');
        }
    });
    
    // 更新步骤显示
    elements.steps.forEach((step, index) => {
        if (index === careerState.currentStep) {
            step.classList.add('active');
        } else {
            step.classList.remove('active');
        }
    });
    
    // 更新导航按钮状态
    elements.prevBtn.disabled = careerState.currentStep === 0;
    
    if (careerState.currentStep === careerState.totalSteps - 1) {
        elements.nextBtn.innerHTML = '<i class="fas fa-check-circle"></i> 完成探索';
    } else {
        elements.nextBtn.innerHTML = '下一步 <i class="fas fa-arrow-right"></i>';
    }
    
    // 保存状态
    saveToLocalStorage();
}

// 保存到本地存储
function saveToLocalStorage() {
    try {
        localStorage.setItem('careerExplorerState', JSON.stringify(careerState));
        
        if (!careerState.saved) {
            careerState.saved = true;
            showSaveStatus('数据已保存', 'success');
        }
    } catch (error) {
        console.error('保存数据失败:', error);
        showSaveStatus('保存失败', 'error');
    }
}

// 加载保存的数据
function loadSavedData() {
    try {
        const saved = localStorage.getItem('careerExplorerState');
        if (saved) {
            const parsed = JSON.parse(saved);
            Object.assign(careerState, parsed);
            
            // 恢复表单状态
            restoreFormState();
            
            showSaveStatus('已恢复保存的数据', 'info');
        }
    } catch (error) {
        console.error('加载数据失败:', error);
    }
}

// 恢复表单状态
function restoreFormState() {
    // 恢复硬约束
    const { constraints } = careerState.data;
    if (constraints.time) elements.timeConstraint.value = constraints.time;
    if (constraints.location) elements.locationConstraint.value = constraints.location;
    if (constraints.financial) elements.financialConstraint.value = constraints.financial;
    
    // 恢复优势领域
    elements.skillsCheckboxes.forEach(checkbox => {
        checkbox.checked = careerState.data.strengths.includes(checkbox.value);
        if (checkbox.checked) {
            checkbox.closest('.checkbox-item').classList.add('selected');
        }
    });
    updateSkillsCounter();
    
    // 恢复环境偏好
    elements.environmentCheckboxes.forEach(checkbox => {
        checkbox.checked = careerState.data.preferences.environment.includes(checkbox.value);
        if (checkbox.checked) {
            checkbox.closest('.checkbox-item').classList.add('selected');
        }
    });
    
    // 恢复价值观选择（排序选择器）
    const sortedValues = careerState.data.preferences.values || [];
    const valueSelectors = document.querySelectorAll('.value-selector');
    
    if (valueSelectors.length > 0 && sortedValues.length > 0) {
        // 假设values是按照排序保存的数组
        sortedValues.forEach((value, index) => {
            if (index < valueSelectors.length) {
                valueSelectors[index].value = value;
                
                // 触发值选择处理
                setTimeout(() => {
                    handleValueSelection();
                }, 100);
            }
        });
    }
    
    // 恢复方向选择
    const { direction } = careerState.data;
    if (direction.industry) elements.industrySelector.value = direction.industry;
    if (direction.function) elements.functionSelector.value = direction.function;
}

// 显示通知
function showNotification(message, type = 'info') {
    // 移除现有通知
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    // 创建新通知
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${getNotificationIcon(type)}"></i>
        <span>${message}</span>
        <button class="notification-close"><i class="fas fa-times"></i></button>
    `;
    
    // 添加到页面
    document.body.appendChild(notification);
    
    // 添加样式
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        background: ${getNotificationColor(type)};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 1000;
        animation: slideIn 0.3s ease;
    `;
    
    // 关闭按钮事件
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    });
    
    // 自动消失
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 3000);
    
    // 添加动画
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}

// 显示保存状态
function showSaveStatus(message, type) {
    elements.saveStatus.innerHTML = `
        <i class="fas fa-${getNotificationIcon(type)}"></i>
        ${message}
    `;
    
    elements.saveStatus.style.background = `linear-gradient(135deg, ${getNotificationColor(type)}, ${getNotificationColor(type)}80)`;
    
    setTimeout(() => {
        elements.saveStatus.innerHTML = `
            <i class="fas fa-save"></i>
            自动保存已启用
        `;
        elements.saveStatus.style.background = 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))';
    }, 2000);
}

// 辅助函数
function getNotificationIcon(type) {
    const icons = {
        success: 'check-circle',
        warning: 'exclamation-triangle',
        error: 'times-circle',
        info: 'info-circle'
    };
    return icons[type] || 'info-circle';
}

function getNotificationColor(type) {
    const colors = {
        success: '#8bc34a',
        warning: '#ffb74d',
        error: '#f44336',
        info: '#9b8bba'
    };
    return colors[type] || '#9b8bba';
}

function getMatchClass(score) {
    if (score >= 80) return 'high-match';
    if (score >= 60) return 'medium-match';
    return 'low-match';
}


function getIndustryName(industry) {
    const names = {
        'tech-internet': '科技互联网',
        'finance': '金融投资',
        'consulting': '咨询专业服务',
        'education': '教育培训',
        'healthcare': '医疗健康',
        'creative-media': '创意媒体',
        'tech': '科技互联网',
        'creative': '创意媒体'
    };
    return names[industry] || industry;
}

function getFunctionName(func) {
    const names = {
        'product-management': '产品管理',
        'tech-development': '技术研发',
        'data-analysis': '数据分析',
        'marketing': '市场营销',
        'sales-business': '销售业务',
        'operations': '运营管理',
        'product': '产品管理',
        'tech': '技术研发',
        'sales': '销售业务',
        'analysis': '数据分析'
    };
    return names[func] || func;
}

function getDirectionDescription(industry, func) {
    const descriptions = {
        'tech-product': '在科技公司负责产品规划、设计和管理的岗位',
        'tech-tech': '从事软件开发、系统架构等技术工作的岗位',
        'finance-analysis': '在金融机构从事数据分析、投资研究的岗位',
        'consulting-analysis': '在咨询公司为客户提供专业分析和建议的岗位'
    };
    
    const key = `${industry}-${func}`;
    return descriptions[key] || '基于你的选择匹配的职业方向';
}

function getRelatedDirectionDescription(industry, func) {
    return `与${getIndustryName(industry)}行业${getFunctionName(func)}相关的其他岗位`;
}

function getIndustryTag(industry) {
    const tags = {
        tech: '高科技',
        finance: '金融',
        consulting: '专业服务',
        education: '教育',
        healthcare: '医疗',
        creative: '创意'
    };
    return tags[industry] || industry;
}

function getFunctionTag(func) {
    const tags = {
        product: '产品',
        tech: '技术',
        marketing: '市场',
        sales: '销售',
        operations: '运营',
        analysis: '分析'
    };
    return tags[func] || func;
}

function getRequiredSkills(industry, func) {
    const skills = {
        tech: ['编程能力', '系统设计', '问题解决'],
        product: ['产品思维', '用户研究', '项目管理'],
        analysis: ['数据分析', '逻辑思维', '报告撰写'],
        marketing: ['市场分析', '创意策划', '沟通表达']
    };
    
    return skills[func] || ['沟通能力', '团队合作', '学习能力'];
}

function getRelatedSkills(industry, func) {
    return ['跨领域知识', '行业理解', '综合能力'];
}

function getGrowthPotential(industry, func) {
    const potentials = {
        tech: '高',
        product: '高',
        finance: '中高',
        consulting: '中高',
        analysis: '中'
    };
    
    return potentials[func] || '中';
}

function getMatchAnalysis(direction) {
    const { matchScore } = direction;
    
    if (matchScore >= 80) {
        return '与你的优势领域和偏好高度匹配，是优先考虑的方向';
    } else if (matchScore >= 60) {
        return '与你的选择有一定匹配度，可以作为备选方向';
    } else {
        return '匹配度一般，可能需要进一步调整或学习新技能';
    }
}

function getTimeLabel(time) {
    const labels = {
        '20': '20小时以下（兼职）',
        '40': '40小时（标准全职）',
        '50': '50-60小时（高强度）',
        '60': '60小时以上（创业/投行）'
    };
    return labels[time] || time;
}

function getLocationLabel(location) {
    const labels = {
        'beijing': '一线城市',
        'new-tier': '新一线城市',
        'hometown': '家乡或附近',
        'remote': '远程办公',
        'flexible': '地点灵活'
    };
    return labels[location] || location;
}

function getFinancialLabel(financial) {
    const labels = {
        '5000': '5000-8000元',
        '8000': '8000-12000元',
        '12000': '12000-18000元',
        '18000': '18000元以上'
    };
    return labels[financial] || financial;
}

function getStrengthLabel(strength) {
    const labels = {
        'creative': '创意与设计',
        'analytical': '分析与研究',
        'technical': '技术与工程',
        'communication': '沟通与表达',
        'leadership': '领导与管理',
        'organizational': '组织与执行'
    };
    return labels[strength] || strength;
}

function getEnvironmentLabel(environment) {
    const labels = {
        'team': '团队协作',
        'independent': '独立工作',
        'dynamic': '动态变化',
        'stable': '稳定规律'
    };
    return labels[environment] || environment;
}

function getValueLabel(value) {
    const labels = {
        'growth': '成长发展',
        'balance': '工作生活平衡',
        'impact': '社会影响',
        'income': '收入报酬',
        'autonomy': '自主权',
        'stability': '稳定性'
    };
    return labels[value] || value;
}

// 生成匹配依据函数
function generateMatchReasons(industry, func, strengths, preferences, constraints, matchScore) {
    const reasons = [];
    
    // 1. 优势领域匹配
    if (strengths.includes('technical') && industry === 'tech-internet') {
        reasons.push('你的技术优势与科技互联网行业高度匹配');
    }
    
    if (strengths.includes('analytical') && func === 'data-analysis') {
        reasons.push('你的分析能力与数据分析职能完美契合');
    }
    
    if (strengths.includes('creative') && industry === 'creative-media') {
        reasons.push('你的创意能力在创意媒体行业有很大发挥空间');
    }
    
    if (strengths.includes('communication') && func === 'product-management') {
        reasons.push('你的沟通能力是产品管理岗位的重要优势');
    }
    
    // 2. 偏好匹配
    if (preferences.environment.includes('dynamic') && industry === 'tech-internet') {
        reasons.push('你喜欢动态变化的环境，科技互联网行业正好符合');
    }
    
    if (preferences.environment.includes('stable') && industry === 'education') {
        reasons.push('你偏好稳定规律的工作，教育行业通常提供这样的环境');
    }
    
    if (preferences.values.includes('growth') && industry === 'tech-internet') {
        reasons.push('你重视成长发展，科技互联网行业有丰富的成长机会');
    }
    
    if (preferences.values.includes('stability') && industry === 'finance') {
        reasons.push('你追求稳定性，金融行业通常提供稳定的职业发展');
    }
    
    // 3. 硬约束匹配
    if (constraints.time === '40' && industry === 'consulting') {
        reasons.push('你的时间投入期望与咨询行业的标准工作时间匹配');
    }
    
    if (constraints.location === 'beijing' && industry === 'creative-media') {
        reasons.push('你选择的一线城市是创意媒体行业的主要聚集地');
    }
    
    if (constraints.financial === '12000' && industry === 'tech-internet') {
        reasons.push('你的薪资期望在科技互联网行业是合理的起薪范围');
    }
    
    // 4. 行业职能组合匹配
    if (industry === 'tech-internet' && func === 'product-management') {
        reasons.push('科技互联网行业的产品管理岗位是当前热门方向');
    }
    
    if (industry === 'finance' && func === 'data-analysis') {
        reasons.push('金融行业的数据分析岗位有很好的发展前景');
    }
    
    if (industry === 'consulting' && func === 'product-management') {
        reasons.push('咨询行业的项目管理需要综合能力，与你的优势匹配');
    }
    
    // 5. 根据匹配分数添加总结
    if (matchScore >= 80) {
        reasons.push('综合评估显示这是一个高度匹配的职业方向');
    } else if (matchScore >= 60) {
        reasons.push('这是一个有良好匹配度的职业方向，值得考虑');
    } else {
        reasons.push('这个方向有一定匹配度，可能需要进一步技能提升');
    }
    
    // 如果没有生成足够的理由，添加通用理由
    if (reasons.length < 3) {
        reasons.push('基于你的多方面选择，这个方向有较好的综合匹配度');
        reasons.push('这个职业方向在当前市场有稳定的需求和发展空间');
    }
    
    return reasons.slice(0, 4); // 最多返回4个理由
}

// 生成评估页面函数（增强版，显示匹配依据）
function generateEvaluationPage(directions) {
    debugLog('generateEvaluationPage被调用，方向数量:', directions.length);
    
    if (!elements.evaluationResults) {
        console.error('evaluationResults元素不存在！');
        // 尝试重新获取
        elements.evaluationResults = document.getElementById('evaluationResults');
        if (!elements.evaluationResults) {
            console.error('仍然无法找到evaluationResults元素');
            return;
        }
    }
    
    // 清空现有内容
    elements.evaluationResults.innerHTML = '';
    
    // 为每个方向生成评估卡片
    directions.forEach((direction, index) => {
        const evaluationCard = document.createElement('div');
        evaluationCard.className = `evaluation-card ${getMatchClass(direction.matchScore)}`;
        
        // 生成匹配依据HTML
        const matchReasons = direction.matchReasons || generateMatchReasons(
            direction.industry, 
            direction.function, 
            careerState.data.strengths, 
            careerState.data.preferences, 
            careerState.data.constraints, 
            direction.matchScore
        );
        
        const reasonsHTML = matchReasons.map(reason => `
            <div class="match-reason">
                <i class="fas fa-check-circle"></i>
                <span>${reason}</span>
            </div>
        `).join('');
        
        evaluationCard.innerHTML = `
            <div class="evaluation-header">
                <h4>${direction.title}</h4>
                <div class="match-score">${direction.matchScore}%</div>
            </div>
            <div class="match-bar">
                <div class="match-fill" style="width: ${direction.matchScore}%"></div>
            </div>
            <p class="match-text">${direction.description}</p>
            
            <div class="match-reasons">
                <h5><i class="fas fa-lightbulb"></i> 为什么推荐这个方向？</h5>
                ${reasonsHTML}
            </div>
            
            <div class="recommendation-tags">
                ${direction.tags.map(tag => `<span>${tag}</span>`).join('')}
            </div>
            <div class="evaluation-details">
                <div class="detail-item">
                    <i class="fas fa-chart-line"></i>
                    <span>成长潜力: ${direction.growth || '中'}</span>
                </div>
                <div class="detail-item">
                    <i class="fas fa-tools"></i>
                    <span>关键技能: ${direction.skills ? direction.skills.join('、') : '沟通能力、团队合作、学习能力'}</span>
                </div>
                <div class="detail-item">
                    <i class="fas fa-industry"></i>
                    <span>行业: ${getIndustryName(direction.industry)}</span>
                </div>
                <div class="detail-item">
                    <i class="fas fa-briefcase"></i>
                    <span>职能: ${getFunctionName(direction.function)}</span>
                </div>
            </div>
        `;
        
        elements.evaluationResults.appendChild(evaluationCard);
    });
    
    // 保存推荐结果
    careerState.data.recommendations = directions;
    saveToLocalStorage();
    
    debugLog('评估页面生成完成');
}

// 初始化应用
window.addEventListener('DOMContentLoaded', init);
