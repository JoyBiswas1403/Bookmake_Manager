module.exports = {
    testEnvironment: 'node',
    transformIgnorePatterns: [],
    transform: {
        '^.+\\.m?js$': ['babel-jest', {
            presets: [['@babel/preset-env', { targets: { node: 'current' } }]],
        }],
    },
};
