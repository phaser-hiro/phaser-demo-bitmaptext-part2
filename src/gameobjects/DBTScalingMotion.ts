// 各種型定義
type Pos = Phaser.Types.Math.Vector2Like;

// 拡張メソッド 宣言
declare module "phaser" {
    namespace GameObjects {
        interface GameObjectFactory {
            DBTScalingMotion(x: number, y: number, font: string, text: string | string[], config?: ScalingMotionConfig, align?: number): DBTScalingMotion;
        }
    }
    // Types.GameObjects.BitmapText ネームスペースで型を定義する場合
    /*
    namespace Types.GameObjects.BitmapText {
        interface ScalingMotionConfig {
            speed?: number;
            minScale?: number;
            maxScale?: number;
            angleStep?: number;
        }
    }
    */
}

export interface ScalingMotionConfig {
    speed?: number;
    minScale?: number;
    maxScale?: number;
    angleStep?: number;
}

/**
 *  DynamicBitmapText クラスから継承し、新たにクラスを定義
 */
export class DBTScalingMotion extends Phaser.GameObjects.DynamicBitmapText {
    private speed: number = 4;
    private minScale: number = 0.5;
    private maxScale: number = 1.0;
    private angleStep: number = -30;

    private charPos: Array<Pos>;
    private curSp: number = 0

    constructor(scene: Phaser.Scene, x: number, y: number, font: string, text: string | string[], config?: ScalingMotionConfig, size?: number, align?: number) {
        super(scene, x, y, font, text, size, align);

        if (config?.speed) {
            this.speed = config.speed;
        }
        if (config?.minScale) {
            this.minScale = config.minScale;
        }
        if (config?.maxScale) {
            this.maxScale = config.maxScale;
        }
        if (config?.angleStep) {
            this.angleStep = config.angleStep;
        }

        this.charPos = Array.from({ length: text.length }) as Array<Pos>;
        super.setDisplayCallback(this.motion);

        return this;
    }

    static init() {
        const CLASS_NAME = "DBTScalingMotion";
        if (!Phaser.GameObjects.GameObjectFactory.prototype.hasOwnProperty(CLASS_NAME)) {
            Phaser.GameObjects.GameObjectFactory.register(CLASS_NAME,
                function (this: DBTScalingMotion, x: number, y: number, font: string, text: string, config?: ScalingMotionConfig, size?: number, align?: number) {
                    return this.displayList.add(new DBTScalingMotion(this.scene, x, y, font, text, config, size, align));
                });
        }
    }

    private motion(data: Phaser.Types.GameObjects.BitmapText.DisplayCallbackConfig)
        : Phaser.Types.GameObjects.BitmapText.DisplayCallbackConfig {
        const parent = data.parent as DBTScalingMotion;
        if (!parent.charPos[data.index]) {
            parent.charPos[data.index] = { x: data.x, y: data.y } as Pos;
        }
        const char: Phaser.Types.GameObjects.BitmapText.BitmapFontCharacterData
            = parent.fontData.chars[data.charCode]
        parent.curSp += parent.speed / 1000;
        const ang = data.index * Phaser.Math.DegToRad(parent.angleStep) + parent.curSp;
        const scale = (Math.sin(ang) + 1) / 2 * (parent.maxScale - parent.minScale) + parent.minScale;
        data.scale = scale;
        const posXBase = parent.charPos[data.index].x / scale;
        const halfCharW = (char.width / 2) / scale;
        data.x = posXBase + halfCharW * (1 - scale);
        data.y = parent.charPos[data.index].y / scale +
            ((parent.fontData.lineHeight / 2) / scale) * (1 - scale);
        if (parent.curSp >= Math.PI * 2) {
            parent.curSp -= Math.PI * 2;
        }
        return data;
    }
}
