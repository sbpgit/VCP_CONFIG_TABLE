sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/routing/History",
    'sap/f/library',
    "sap/ui/core/CustomData"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, History, fioriLibrary, CustomData) {
        "use strict";
        var that;

        return Controller.extend("vcpif.vcpconfigtable.controller.View2", {
            onInit: function () {

                that = this;
                that.data;
                that.data1 = [];
                that.data2 = [];
                that.paramsData = [];
                that.oModel;
                that.i = 1;
                that.extDataLen;
                that.filteredRes;
                that.serviceId;


                that.byId("footer").setVisible(false)
                that.byId("Vbox").setVisible(false)


                // that.getOwnerComponent().getRouter().navTo("View3");
                that.oGModel = that.getOwnerComponent().getModel("oGModel");
                that.layoutModel = that.getOwnerComponent().getModel("layoutModel");

                var oModel = new sap.ui.model.json.JSONModel();
                oModel.setData({
                    items: []
                });
                var tree = that.byId("tree");

                // Attach event handlers for node expanding and collapsing
                tree.attachToggleOpenState(this.onNodeToggle, this);
                that.BindingData()

            },

            BindingData: function () {
                var oModel = that.getOwnerComponent().getModel("oModel");

                oModel.bindList("/CONFIG_INT_TAB").requestContexts().then(function (aContexts) {
                    // Convert contexts to plain objects
                    aContexts.forEach(function (oContext) {
                        that.data1.push(oContext.getObject());
                    });

                }).catch(function (oError) {
                    console.error("Error while reading data", oError);
                });

                oModel.bindList("/INTERFACE_SERV_CONFIG").requestContexts().then(function (aContexts) {
                    // Convert contexts to plain objects
                    aContexts.forEach(function (oContext) {
                        that.paramsData.push(oContext.getObject());
                    });

                }).catch(function (oError) {
                    console.error("Error while reading data", oError);
                });

            },

            Auth_setter: function (oEvent) {
                var selectedItem = oEvent.getParameters().selectedItem.getText()
                var conn_no = oEvent.oSource.getParent().getParent().getProperty("headerText")
                var list2 = that.byId("List125").getItems();
                var aItems = that.byId("List125").getModel().oData.items;

                aItems.forEach(point => {
                    if (point.name == conn_no) {
                        if (selectedItem == "Basic") {
                            point.username = true
                            point.password = true
                            point.clientId = false,
                                point.clientSecret = false,
                                point.TokenUrl = false
                        }
                        if (selectedItem == "oAuth2.0") {
                            point.username = false
                            point.password = false
                            point.clientId = true,
                                point.clientSecret = true,
                                point.TokenUrl = true
                        }
                        if (selectedItem == "NoAuth") {
                            point.username = false
                            point.password = false
                            point.clientId = false,
                                point.clientSecret = false,
                                point.TokenUrl = false
                        }
                        if (selectedItem == "oAuth2.0 JWT") {
                            point.username = false
                            point.password = false
                            point.clientId = false,
                                point.clientSecret = false,
                                point.TokenUrl = true
                        }
                    }
                })
                that.byId("List125").getModel().setProperty("/items", aItems);

            },

            // To bind data to external 
            external_log_binding: async function () {

                let getConnectionArray = await that.getConnectionDetails()

                console.log(getConnectionArray)


                that.serviceId = that.oGModel.getProperty("/serviceId");
                that.finalArray = [];
                var oModel1 = new sap.ui.model.json.JSONModel();

                that.filteredRes = getConnectionArray.filter(i => {
                    return i.SERVICE_ID == that.serviceId
                })
                console.log(that.filteredRes);
                that.extDataLen = that.filteredRes.length + 1;
                that.i = 1 + that.filteredRes.length;
                var count = 1;

                that.filteredRes.forEach(e => {
                    e["len"] = count++;
                    if (e.Auth_type == "Basic") {
                        e["username"] = JSON.parse(e.Credentials)[0].username
                        e["password"] = JSON.parse(e.Credentials)[0].password
                        that.finalArray.push(e);
                    }
                    else if (e.Auth_type == "oAuth2.0") {
                        e["clientId"] = JSON.parse(e.Credentials)[0].clientId
                        e["secretId"] = JSON.parse(e.Credentials)[0].clientSecret
                        e["tokenurl"] = JSON.parse(e.Credentials)[0].tokenurl
                        that.finalArray.push(e);
                    }

                    else if (e.Auth_type == "oAuth2.0 JWT") {
                        e["tokenurl"] = JSON.parse(e.Credentials)[0].tokenurl
                        that.finalArray.push(e);
                    }

                    else if (e.Auth_type == "NoAuth") {
                        that.finalArray.push(e);
                    }
                }
                )
                oModel1.setData({
                    items: that.finalArray
                })


                that.getView().byId("idList").setModel(oModel1);


            },
            getConnectionDetails: async function () {

                let externalData = [];
                var oModel = this.getOwnerComponent().getModel("oModel");

                try {
                    const aContexts = await oModel
                        .bindList("/interface_ext_log")
                        .requestContexts();

                    aContexts.forEach(function (oContext) {
                        externalData.push(oContext.getObject());
                    });

                } catch (oError) {
                    console.error("Error while reading data", oError);
                }

                return externalData;
            },
            defaultDetails: function () {

                var id = that.oGModel.getProperty("/serviceId");
                var desc = that.oGModel.getProperty("/serviceDesc");
                var obj;
                var aType = [];
                var aParam = [];
                var typeName;
                var serDesc;
                that.aTypeName = [];
                var oTree = that.getView().byId("tree");

                if (desc == "Job Feed") {
                    that.byId("idcmb").getItems()[0].setEnabled(false);
                }

                // lab.setText("Get File Certificate Settings");

                for (var i = 0; i < that.data1.length; i++) {
                    if (id == that.data1[i].SERVICE_ID) {
                        var intfType = that.data1[i].INTERFACE_TYPE;
                        aType.push(intfType);
                    }

                }
                for (var j = 0; j < aType.length; j++) {
                    if (aType[j] == 1) {
                        for (var k = 0; k < that.paramsData.length; k++) {

                            if (id == that.paramsData[k].SERVICE_ID && that.paramsData[k].INTERFACE_TYPE == 1) {
                                var pId = that.paramsData[k].PARAMETER_ID;
                                var vId = that.paramsData[k].VALUE_ID;
                                if (pId == 1) {
                                    var tyName = "Create";
                                }
                                if (pId == 2) {
                                    var tyName = "Read";
                                }
                                if (pId == 3) {
                                    var tyName = "Update";
                                }
                                if (pId == 4) {
                                    var tyName = "Delete";
                                }

                                var pObj = {
                                    tName: tyName,
                                    valId: vId
                                }
                                aParam.push(pObj);

                            }
                        }
                        obj = {
                            typeName: "API",
                            serDesc: desc,
                            key: false,
                            node: [],
                            external: false
                        }
                        for (var c = 0; c < aParam.length; c++) {

                            var oNode = {
                                typeName: aParam[c].tName,
                                key: true,
                                selKey: aParam[c].valId,
                                serDesc: desc
                            }
                            obj.node.push(oNode);
                        }


                        that.aTypeName.push(obj);
                    }
                    else if (aType[j] == 2) {
                        obj = {
                            typeName: "Manual",
                            serDesc: desc,
                            key: false,
                            external: false
                        }
                        that.aTypeName.push(obj);
                    }
                    else if (aType[j] == 3) {
                        obj = {
                            typeName: "External",
                            serDesc: desc,
                            key: false,
                            node: [],
                            external: false
                        }
                        var oNode2_1 = {
                            typeName: "Path",
                            key: false,
                            external: true
                        }

                        obj.node.push(oNode2_1);

                        that.aTypeName.push(obj);
                    }

                }
                that.oGModel.setProperty("/aTypes", that.aTypeName);



                var oModel = new sap.ui.model.json.JSONModel({
                    items: that.aTypeName
                });

                that.getView().setModel(oModel, "treeModel");

            },

            onToggle: function (oEvent) {
                that.byId("tree").expandToLevel(1);
            },
            onClose: function () {
                var oFCL = this.oView.getParent().getParent();
                oFCL.setLayout(fioriLibrary.LayoutType.OneColumn);
            },

            onChange: function (oEvent) {
                that.serviceId = that.oGModel.getProperty("/serviceId");
                if (that.serviceId == "10") {
                    if (oEvent.getSource().getParent().mAggregations.items[0].mProperties.text == "Read") {
                        if (oEvent.getParameters().selectedItem.getText() == "Applicable") {

                            if (!that.oComboBox) {
                                var oData = {
                                    "items": [
                                        { "key": "td30", "text": "30 Sec" },
                                        { "key": "td1", "text": "1 Min" },
                                        { "key": "td1.5", "text": "1.5 Min" },
                                        { "key": "td2", "text": "2 Min" },
                                        { "key": "td2.5", "text": "2.5 Min" },
                                        { "key": "td3", "text": "3 Min" },
                                        { "key": "td3.5", "text": "3.5 Min" },
                                        { "key": "td4", "text": "4 Min" },
                                        { "key": "td4.5", "text": "4.5 Min" },
                                        { "key": "td5", "text": "5 Min" },
                                        { "key": "td5.5", "text": "5.5 Min" },
                                        { "key": "td6", "text": "6 Min" },
                                        { "key": "td6.5", "text": "6.5 Min" },
                                        { "key": "td7", "text": "7 Min" },
                                        { "key": "td7.5", "text": "7.5 Min" },
                                        { "key": "td8", "text": "8 Min" },
                                        { "key": "td8.5", "text": "8.5 Min" },
                                        { "key": "td9", "text": "9 Min" },
                                        { "key": "td9.5", "text": "9.5 Min" },
                                        { "key": "td10", "text": "10 Min" },
                                    ]
                                };

                                var oModel = new sap.ui.model.json.JSONModel(oData);
                                this.getView().setModel(oModel);


                                // Create ComboBox
                                that.oComboBox = new sap.m.ComboBox("dynComBox", {

                                    items: {
                                        path: "/items",
                                        template: new sap.ui.core.ListItem({

                                            key: "{key}",
                                            text: "{text}"
                                        })
                                    }
                                }).addStyleClass("dynWidth2");

                                var oLabel = new sap.m.Label({
                                    text: "SetTimeDelay",
                                    labelFor: "dynComBox" // Links the label to the ComboBox

                                }).addStyleClass("dynWidth1");

                                // Optionally set a default value
                                // oComboBox.setSelectedKey("001");

                                that.oHBox = new sap.m.HBox("dynamicHBox", {
                                    items: [oLabel, that.oComboBox]
                                });

                                var mainVBox = this.getView().byId("vboxContainer"); // Assuming you have a VBox with this ID

                                mainVBox.addItem(that.oHBox);
                            }


                        }
                        else {
                            if (that.oHBox) {
                                that.getView().byId("vboxContainer").removeItem(that.oHBox);
                                that.oHBox.destroy(); // Clean up memory
                                that.oComboBox = null;
                                that.oHBox = null;
                            }
                        }

                    }
                }



            },

            onSubmitChanges: function () {
                var infType = 1;
                var obj;
                var pId;

                var treeItems = that.byId("tree").getModel('treeModel').getData().items[0].node;
                var aUpdated = [];

                for (var i = 0; i < treeItems.length; i++) {
                    if (treeItems[i].typeName == "Create") {
                        pId = 1;
                    }
                    if (treeItems[i].typeName == "Read") {
                        pId = 2;
                    }
                    if (treeItems[i].typeName == "Update") {
                        pId = 3;
                    }
                    if (treeItems[i].typeName == "Delete") {
                        pId = 4;
                    }
                    if (treeItems[i].selKey == "AU") {
                        obj = {
                            PARAMETER_ID: pId,
                            VALUE_ID: "AU"
                        }
                    }
                    if (treeItems[i].selKey == "M") {
                        obj = {
                            PARAMETER_ID: pId,
                            VALUE_ID: "M"
                        }
                    }
                    if (treeItems[i].selKey == "N") {
                        obj = {
                            PARAMETER_ID: pId,
                            VALUE_ID: "N"
                        }
                    }
                    if (treeItems[i].selKey == "A") {
                        obj = {
                            PARAMETER_ID: pId,
                            VALUE_ID: "A"
                        }
                    }
                    aUpdated.push(obj);

                }
                for (var j = 0; j < aUpdated.length; j++) {

                    // that.oDataModel.update("/INTERFACE_SERV_CONFIG(SERVICE_ID=" + that.serviceId + ",INTERFACE_TYPE=" + infType + ",PARAMETER_ID=" + aUpdated[j].PARAMETER_ID + ")", aUpdated[j], {
                    //     success: function (result) {

                    //         that.byId("idBtn").setVisible(false)
                    //         sap.m.MessageToast.show("Updated successfully");

                    //     },
                    //     error: function (error) {
                    //         sap.m.MessageToast.show("Not updated");
                    //     }
                    // })

                    var oModel = this.getView().getModel(); // OData V4 model

                    var sPath =
                        "/INTERFACE_SERV_CONFIG(" +
                        "SERVICE_ID=" + that.serviceId + "," +
                        "INTERFACE_TYPE=" + infType + "," +
                        "PARAMETER_ID=" + aUpdated[j].PARAMETER_ID +
                        ")";

                    var oContext = oModel.bindContext(sPath);
                    var oBoundCtx = oContext.getBoundContext();

                    oBoundCtx.setProperty("VALUE_ID", aUpdated[j].VALUE_ID);

                    oModel.submitBatch("auto").then(function () {
                        that.byId("idBtn").setVisible(false);
                        sap.m.MessageToast.show("Updated successfully");
                    }).catch(function (err) {
                        sap.m.MessageToast.show("Not updated");
                    });
                }
            },
            onCancel: function () {
                that.defaultDetails();
                that.byId("tree").expandToLevel(1);
                that.byId("idBtn").setVisible(false);

            },


            onHelp: function () {
                that.helpDialog.open();
            },
            onCloseDialog: function () {
                that.helpDialog.close();
            },
            onHelp2: function () {
                that.layoutModel.setProperty("/layout", "ThreeColumnsMidExpanded");
                var oThirdController = sap.ui.controller("vcpif.vcpconfigtable.controller.View3");
                oThirdController.document();
                // oThirdController.onContextChange()


            },


            onAdd: function () {
                that.byId("List125").setVisible(true)
                that.byId("footer").setVisible(true)
                var increatment = that.i++;

                var len = that.byId("List125").getItems().length;

                var oModel = new sap.ui.model.json.JSONModel();

                if (len == 0) {

                    var aItems = [];

                    var newItem = {
                        name: "Connection " + increatment,
                        username: false,
                        password: false,
                        clientId: false,
                        clientSecret: false,
                        TokenUrl: false

                    };
                    aItems.push(newItem);

                }
                if (len > 0) {
                    var aItems = that.byId("List125").getModel().oData.items;
                    var newItem1 = {
                        name: "Connection " + increatment,
                        username: false,
                        password: false,
                        clientId: false,
                        clientSecret: false,
                        TokenUrl: false

                    };
                    aItems.push(newItem1);

                }
                oModel.setData({
                    items: aItems
                })
                that.byId("List125").setModel(oModel);


            },



            External_db_call: function () {
                var external_list = that.byId("List125")
                var oModel = that.byId("List125").getModel();
                that.serviceId = that.oGModel.getProperty("/serviceId");

                var item = [];
                var post_array = []

                for (let index = 0; index < external_list.getItems().length; index++) {
                    const element = that.byId("List125").getItems()[index];
                    var apprType;
                    var aptype = element.mAggregations.content[0].mAggregations.content[8].mAggregations.items[1].mAggregations.items[0].getSelected()
                    if (aptype == true) {
                        apprType = "Manual"
                    }
                    if (aptype == false) {
                        apprType = "Automated"
                    }
                    let new_obj = {
                        Connection: element.mAggregations.content[0].mAggregations.content[1].mAggregations.items[1].mProperties.value,
                        SERVICE_ID: that.serviceId,
                        Path: element.mAggregations.content[0].mAggregations.content[2].mAggregations.items[1].mProperties.value,
                        Auth_type: element.mAggregations.content[0].mAggregations.content[3].mAggregations.items[1].mProperties.value,
                        Approval_type: apprType


                    }
                    var Credentials = []
                    var Credential = {}
                    if (new_obj.Auth_type == "Basic") {
                        Credential['username'] = element.mAggregations.content[0].mAggregations.content[4].mAggregations.items[0].mAggregations.items[1].mProperties.value
                        Credential['password'] = element.mAggregations.content[0].mAggregations.content[5].mAggregations.items[0].mAggregations.items[1].mProperties.value
                        Credentials.push(Credential)
                        new_obj['Credentials'] = JSON.stringify(Credentials);
                    }

                    if (new_obj.Auth_type == "oAuth2.0") {
                        Credential['clientId'] = element.mAggregations.content[0].mAggregations.content[6].mAggregations.items[0].mAggregations.items[1].mProperties.value
                        Credential['clientSecret'] = element.mAggregations.content[0].mAggregations.content[7].mAggregations.items[0].mAggregations.items[1].mProperties.value
                        Credential['tokenurl'] = element.mAggregations.content[0].mAggregations.content[8].mAggregations.items[0].mAggregations.items[1].mProperties.value
                        Credentials.push(Credential)
                        new_obj['Credentials'] = JSON.stringify(Credentials)
                    }
                    if (new_obj.Auth_type == "oAuth2.0 JWT") {
                        Credential['tokenurl'] = element.mAggregations.content[0].mAggregations.content[8].mAggregations.items[0].mAggregations.items[1].mProperties.value
                        Credentials.push(Credential)
                        new_obj['Credentials'] = JSON.stringify(Credentials)
                    }
                    post_array.push(new_obj)

                }

                oModel.setProperty("/items", item);
                that.byId("footer").setVisible(false);

                for (var i = 0; i < post_array.length; i++) {
                    that.oDataModel.create("/interface_ext_log", post_array[i], {
                        success: function (data) {
                            that.byId("List125").setVisible(false)
                            that.external_log_binding()
                        },
                        error: function (error) {
                            console.log(error)
                        }

                    })
                }

            },
            closeParentNode: function () {
                var tree = that.byId("tree");
                that.byId("tree").expandToLevel(0);

                that.byId("Vbox").setVisible(false)
            },
            onNodeToggle: function (event) {
                var oTree = event.getParameters().itemContext.getModel().getData()['items'];
                for (var i = 0; i < oTree.length; i++) {
                    if (oTree[i].typeName == "External" && event.mParameters.expanded == true && event.mParameters.itemIndex !== 0) {
                        that.byId("Vbox").setVisible(true)
                    }
                    else if (oTree[i].typeName == "External" && event.mParameters.expanded == false && event.mParameters.itemIndex !== 0) {
                        that.byId("Vbox").setVisible(false)
                    }
                }
              

            },
            onDecline: function (oEvent) {
                var aListItems = that.byId("List125").getModel().oData.items
                var selectedItem = oEvent.getSource().getBindingContext().getObject().name

                for (var i = 0; i < aListItems.length; i++) {
                    if (selectedItem == aListItems[i].name) {
                        aListItems.splice(i, 1)
                        that.i--;
                        that.byId("footer").setVisible(false)
                    }
                }
                if (aListItems.length > 0) {
                    for (var j = 0; j < aListItems.length; j++) {
                        delete aListItems[j].name;
                        aListItems[j]['name'] = "Connection" + that.extDataLen++
                    }
                }

                that.byId("List125").getModel().refresh(true)
                if (that.byId("List125").getItems().length == 0) {
                    that.byId("List125").setVisible(false);
                }
            },
            onDecline1: function (oEvent) {

                var selectedItem = oEvent.getSource().getBindingContext().getObject().Connection;
                that.oDataModel.remove("/interface_ext_log/" + that.serviceId + "/" + selectedItem, {
                    success: function (data) {
                        that.external_log_binding();
                    },
                    error: function (error) { }
                })

            },


            onCheck: function (oEvent) {
                var selectedItem = oEvent.getSource().getBindingContext().getObject();
                var selectedConn = oEvent.getSource().getBindingContext().getObject().Connection;

                var apprType;
                if (selectedItem.Approval_type == "Automated") {
                    apprType = "Manual"
                }
                if (selectedItem.Approval_type == "Manual") {
                    apprType = "Automated"
                }
                var updatedObj = {

                    Approval_type: apprType,

                }

                that.oDataModel.update("/interface_ext_log/" + that.serviceId + "/" + selectedConn, updatedObj, {
                    success: function (data) {
                        console.log(data.results)
                        sap.m.MessageToast.show("Updated successfully");
                    },
                    error: function () {
                        sap.m.MessageToast.show("Not updated");
                    }
                })
            }


        });
    });