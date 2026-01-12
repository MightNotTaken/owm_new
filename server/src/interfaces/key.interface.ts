export interface KeyInterface {
    key: string;
    type: {
        type?: () => any;
        isMissing?: (value: any) => any;
    } | any;
    native?: boolean;
    optional?: boolean;
}

